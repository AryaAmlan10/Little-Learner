
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mail import Mail, Message
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

import sqlite3
import mysql.connector
import os
import secrets
import hashlib
import requests
import re

from datetime import datetime, timedelta, timezone


# ==========================================
# 1. INITIALIZE FLASK
# ==========================================

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

load_dotenv(
    os.path.join(BASE_DIR, ".env"),
    override=True
)

YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "").strip()


# ==========================================
# 2. GMAIL CONFIGURATION
# ==========================================

app.config["MAIL_SERVER"] = "smtp.gmail.com"
app.config["MAIL_PORT"] = 465
app.config["MAIL_USE_TLS"] = False
app.config["MAIL_USE_SSL"] = True

app.config["MAIL_USERNAME"] = os.getenv(
    "MAIL_USERNAME", ""
).strip()

app.config["MAIL_PASSWORD"] = os.getenv(
    "MAIL_PASSWORD", ""
).replace(" ", "").strip()

app.config["MAIL_DEFAULT_SENDER"] = app.config["MAIL_USERNAME"]

mail = Mail(app)


# ==========================================
# 3. DATABASE CONFIGURATION
# ==========================================

DATABASE = os.path.join(
    BASE_DIR,
    "..",
    "database",
    "cartoonworld.db"
)


# ==========================================
# 4. SUPPORTED CARTOONS
# ==========================================

SUPPORTED_CARTOONS = {
    "tom",
    "doraemon",
    "shinchan",
    "kungfu",
    "spongebob",
    "dragonball"
}


# ==========================================
# 5. CARTOON INFORMATION
# ==========================================

CARTOON_DATA = {
    "tom": {
        "name": "Tom and Jerry",
        "genres": ["Comedy", "Animation", "Family"]
    },

    "doraemon": {
        "name": "Doraemon",
        "genres": ["Comedy", "Sci-Fi", "Adventure"]
    },

    "shinchan": {
        "name": "Shinchan",
        "genres": ["Comedy", "Family", "Animation"]
    },

    "kungfu": {
        "name": "Kung Fu Panda",
        "genres": ["Action", "Comedy", "Adventure"]
    },

    "spongebob": {
        "name": "SpongeBob SquarePants",
        "genres": ["Comedy", "Family", "Animation"]
    },

    "dragonball": {
        "name": "Dragon Ball",
        "genres": ["Action", "Adventure", "Fantasy"]
    }
}


# ==========================================
# 6. CREATE SQLITE DATABASE AND TABLES
# ==========================================

def create_database():

    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)

    connection = sqlite3.connect(DATABASE)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS password_resets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token_hash TEXT UNIQUE NOT NULL,
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            cartoon_id TEXT NOT NULL,
            UNIQUE(user_id, cartoon_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    connection.commit()
    connection.close()


# ==========================================
# 7. SQLITE HELPER FUNCTIONS
# ==========================================

def get_request_data():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None

    return data


def valid_cartoon_id(cartoon_id):

    return (
        isinstance(cartoon_id, str)
        and cartoon_id in SUPPORTED_CARTOONS
    )


def get_database_connection():

    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row

    return connection


# ==========================================
# 8. MYSQL CONNECTION FOR LEARNING FEATURES
# ==========================================

def get_mysql_connection():

    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "localhost"),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv(
            "MYSQL_DATABASE",
            "cartoonworld_learning"
        ),
        connection_timeout=10
    )


# ==========================================
# 9. CREATE MYSQL LEARNING TABLES
# ==========================================

def create_learning_tables():

    connection = get_mysql_connection()
    cursor = connection.cursor()

    try:

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS student_progress (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                age_group VARCHAR(10) NOT NULL,
                subject_name VARCHAR(100) NOT NULL,
                completed_lessons INT DEFAULT 0,
                total_lessons INT DEFAULT 0,
                progress_percentage DECIMAL(5,2) DEFAULT 0.00,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_student_subject (
                    user_id, age_group, subject_name
                )
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS quiz_attempts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                age_group VARCHAR(10) NOT NULL,
                subject_name VARCHAR(100) NOT NULL,
                difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
                total_questions INT NOT NULL,
                correct_answers INT NOT NULL,
                score_percentage DECIMAL(5,2) NOT NULL,
                time_taken INT DEFAULT 0,
                attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS lesson_completions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                age_group VARCHAR(10) NOT NULL,
                subject_name VARCHAR(100) NOT NULL,
                lesson_name VARCHAR(150) NOT NULL,
                completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_student_lesson (
                    user_id, age_group, subject_name, lesson_name
                )
            )
        """)

        connection.commit()

    finally:
        cursor.close()
        connection.close()


# ==========================================
# 10. LEARNING VALIDATION HELPERS
# ==========================================

VALID_AGE_GROUPS = {"1-4", "5-8", "9-12"}

VALID_DIFFICULTIES = {"Easy", "Medium", "Hard"}


def validate_learning_user(user_id):

    if (
        not isinstance(user_id, int)
        or isinstance(user_id, bool)
        or user_id <= 0
    ):
        return False

    connection = get_database_connection()

    try:

        user = connection.execute("""
            SELECT id, role
            FROM users
            WHERE id = ?
        """, (user_id,)).fetchone()

        return user is not None and user["role"] == "child"

    finally:
        connection.close()


def validate_learning_details(age_group, subject_name):

    if age_group not in VALID_AGE_GROUPS:
        return False

    if not isinstance(subject_name, str):
        return False

    subject_name = subject_name.strip()

    if not subject_name or len(subject_name) > 100:
        return False

    return True


def calculate_progress(completed_lessons, total_lessons):

    if total_lessons <= 0:
        return 0.0

    percentage = (
        completed_lessons / total_lessons
    ) * 100

    return round(min(percentage, 100), 2)


# ==========================================
# 11. HOME API
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "project": "CartoonWorld",
        "message": "Welcome to CartoonWorld!",
        "status": "Running"
    })


# ==========================================
# 12. YOUTUBE VIDEO CONFIGURATION
# ==========================================

CARTOON_SEARCHES = {

    "tom": {
        "query": '"Tom and Jerry" official cartoon',
        "keywords": ["tom and jerry", "tom & jerry"]
    },

    "doraemon": {
        "query": "Doraemon official cartoon episodes",
        "keywords": ["doraemon"]
    },

    "shinchan": {
        "query": "Shinchan official cartoon episodes",
        "keywords": ["shinchan", "shin chan"]
    },

    "kungfu": {
        "query": '"Kung Fu Panda" official animation',
        "keywords": ["kung fu panda", "kung-fu panda"]
    },

    "spongebob": {
        "query": '"SpongeBob SquarePants" official cartoon',
        "keywords": [
            "spongebob",
            "sponge bob",
            "spongebob squarepants"
        ]
    },

    "dragonball": {
        "query": '"Dragon Ball" official anime',
        "keywords": ["dragon ball", "dragonball"]
    }
}


def is_relevant_video(title, keywords):

    normalized_title = re.sub(
        r"[^a-z0-9]+",
        " ",
        title.lower()
    ).strip()

    for keyword in keywords:

        normalized_keyword = re.sub(
            r"[^a-z0-9]+",
            " ",
            keyword.lower()
        ).strip()

        if normalized_keyword in normalized_title:
            return True

    return False


@app.route("/api/videos/<cartoon_id>", methods=["GET"])
def get_cartoon_videos(cartoon_id):

    if cartoon_id not in CARTOON_SEARCHES:

        return jsonify({
            "message": "Cartoon not found"
        }), 404

    cartoon_config = CARTOON_SEARCHES[cartoon_id]

    if not YOUTUBE_API_KEY:

        return jsonify({
            "message": "YouTube API key is not configured"
        }), 503

    try:

        response = requests.get(
            "https://www.googleapis.com/youtube/v3/search",
            params={
                "part": "snippet",
                "q": cartoon_config["query"],
                "type": "video",
                "maxResults": 25,
                "safeSearch": "strict",
                "videoEmbeddable": "true",
                "regionCode": "IN",
                "relevanceLanguage": "en",
                "order": "relevance",
                "key": YOUTUBE_API_KEY
            },
            timeout=15
        )

        response.raise_for_status()

        data = response.json()

        videos = []
        seen_video_ids = set()

        for item in data.get("items", []):

            video_id = item.get("id", {}).get("videoId")

            if not video_id:
                continue

            if not (
                len(video_id) == 11
                and all(
                    char.isalnum() or char in "_-"
                    for char in video_id
                )
            ):
                continue

            if video_id in seen_video_ids:
                continue

            snippet = item.get("snippet", {})
            title = snippet.get("title", "")

            if not is_relevant_video(
                title,
                cartoon_config["keywords"]
            ):
                continue

            seen_video_ids.add(video_id)

            thumbnails = snippet.get("thumbnails", {})

            thumbnail = (
                thumbnails.get("high")
                or thumbnails.get("medium")
                or thumbnails.get("default")
                or {}
            )

            videos.append({

                "videoId": video_id,

                "title": title,

                "channel": snippet.get("channelTitle", ""),

                "thumbnail": thumbnail.get("url", ""),

                "watchUrl": (
                    "https://www.youtube.com/watch?v=" + video_id
                ),

                "embedUrl": (
                    "https://www.youtube-nocookie.com/embed/" + video_id
                )

            })

            if len(videos) >= 6:
                break

        return jsonify({

            "cartoon": cartoon_id,

            "total": len(videos),

            "videos": videos

        }), 200

    except requests.RequestException:

        app.logger.exception("YouTube API request failed")

        return jsonify({
            "message": "Unable to fetch YouTube videos. Check your API configuration."
        }), 502

    except (ValueError, KeyError, TypeError):

        app.logger.exception("Invalid YouTube API response")

        return jsonify({
            "message": "Invalid response received from YouTube"
        }), 502


# ==========================================
# 13. REGISTRATION API
# ==========================================

@app.route("/api/register", methods=["POST"])
def register():

    data = get_request_data()

    if data is None:

        return jsonify({
            "message": "Invalid request data"
        }), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    if not all(isinstance(value, str) for value in [
        name, email, password, role
    ]):

        return jsonify({
            "message": "Invalid field values"
        }), 400

    name = name.strip()
    email = email.strip().lower()
    role = role.strip()

    if not name or not email or not password or not role:

        return jsonify({
            "message": "All fields are required"
        }), 400

    if len(password) < 8:

        return jsonify({
            "message": "Password must be at least 8 characters"
        }), 400

    if role not in ["child", "parent"]:

        return jsonify({
            "message": "Invalid account type"
        }), 400

    hashed_password = generate_password_hash(password)

    try:

        with sqlite3.connect(DATABASE) as connection:

            connection.execute("""
                INSERT INTO users (name, email, password, role)
                VALUES (?, ?, ?, ?)
            """, (name, email, hashed_password, role))

        return jsonify({
            "message": "Account created successfully!"
        }), 201

    except sqlite3.IntegrityError:

        return jsonify({
            "message": "Email already registered"
        }), 409

    except sqlite3.Error:

        app.logger.exception("Registration database error")

        return jsonify({
            "message": "Database error"
        }), 500


# ==========================================
# 14. LOGIN API
# ==========================================

@app.route("/api/login", methods=["POST"])
def login():

    data = get_request_data()

    if data is None:

        return jsonify({
            "message": "Invalid request data"
        }), 400

    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    if not all(isinstance(value, str) for value in [
        email, password, role
    ]):

        return jsonify({
            "message": "Invalid field values"
        }), 400

    email = email.strip().lower()
    role = role.strip()

    if not email or not password or not role:

        return jsonify({
            "message": "All fields are required"
        }), 400

    if role not in ["child", "parent"]:

        return jsonify({
            "message": "Invalid account type"
        }), 400

    connection = get_database_connection()

    try:

        user = connection.execute("""
            SELECT * FROM users
            WHERE email = ? AND role = ?
        """, (email, role)).fetchone()

    except sqlite3.Error:

        app.logger.exception("Login database error")

        return jsonify({
            "message": "Database error"
        }), 500

    finally:
        connection.close()

    if user is None:

        return jsonify({
            "message": "Account not found"
        }), 401

    if not check_password_hash(user["password"], password):

        return jsonify({
            "message": "Incorrect password"
        }), 401

    return jsonify({

        "message": "Login successful!",

        "userId": user["id"],

        "name": user["name"],

        "role": user["role"]

    }), 200


# ==========================================
# 15. ADD FAVORITE API
# ==========================================

@app.route("/api/favorites", methods=["POST"])
def add_favorite():

    data = get_request_data()

    if data is None:

        return jsonify({
            "message": "Invalid request data"
        }), 400

    user_id = data.get("userId")
    cartoon_id = data.get("cartoonId")

    if (
        not isinstance(user_id, int)
        or isinstance(user_id, bool)
        or user_id <= 0
        or not valid_cartoon_id(cartoon_id)
    ):

        return jsonify({
            "message": "Invalid user ID or cartoon ID"
        }), 400

    try:

        with sqlite3.connect(DATABASE) as connection:

            user = connection.execute("""
                SELECT id FROM users WHERE id = ?
            """, (user_id,)).fetchone()

            if user is None:

                return jsonify({
                    "message": "User not found"
                }), 404

            existing = connection.execute("""
                SELECT id FROM favorites
                WHERE user_id = ? AND cartoon_id = ?
            """, (user_id, cartoon_id)).fetchone()

            if existing:

                return jsonify({
                    "message": "Cartoon is already in your favorites"
                }), 200

            connection.execute("""
                INSERT INTO favorites (user_id, cartoon_id)
                VALUES (?, ?)
            """, (user_id, cartoon_id))

        return jsonify({
            "message": "Cartoon added to favorites!",
            "cartoonId": cartoon_id
        }), 201

    except sqlite3.Error:

        app.logger.exception("Add favorite database error")

        return jsonify({
            "message": "Unable to add favorite"
        }), 500


# ==========================================
# 16. GET USER FAVORITES API
# ==========================================

@app.route("/api/favorites/<int:user_id>", methods=["GET"])
def get_favorites(user_id):

    if user_id <= 0:

        return jsonify({
            "message": "Invalid user ID"
        }), 400

    try:

        with get_database_connection() as connection:

            user = connection.execute("""
                SELECT id FROM users WHERE id = ?
            """, (user_id,)).fetchone()

            if user is None:

                return jsonify({
                    "message": "User not found"
                }), 404

            favorites = connection.execute("""
                SELECT cartoon_id
                FROM favorites
                WHERE user_id = ?
                ORDER BY id DESC
            """, (user_id,)).fetchall()

            favorite_list = [
                row["cartoon_id"] for row in favorites
            ]

        return jsonify({

            "userId": user_id,

            "total": len(favorite_list),

            "favorites": favorite_list

        }), 200

    except sqlite3.Error:

        app.logger.exception("Get favorites database error")

        return jsonify({
            "message": "Unable to fetch favorites"
        }), 500


# ==========================================
# 17. REMOVE FAVORITE API
# ==========================================

@app.route("/api/favorites", methods=["DELETE"])
def remove_favorite():

    data = get_request_data()

    if data is None:

        return jsonify({
            "message": "Invalid request data"
        }), 400

    user_id = data.get("userId")
    cartoon_id = data.get("cartoonId")

    if (
        not isinstance(user_id, int)
        or isinstance(user_id, bool)
        or user_id <= 0
        or not valid_cartoon_id(cartoon_id)
    ):

        return jsonify({
            "message": "Invalid user ID or cartoon ID"
        }), 400

    try:

        with sqlite3.connect(DATABASE) as connection:

            cursor = connection.execute("""
                DELETE FROM favorites
                WHERE user_id = ? AND cartoon_id = ?
            """, (user_id, cartoon_id))

            if cursor.rowcount == 0:

                return jsonify({
                    "message": "Favorite not found"
                }), 404

        return jsonify({
            "message": "Cartoon removed from favorites!",
            "cartoonId": cartoon_id
        }), 200

    except sqlite3.Error:

        app.logger.exception("Remove favorite database error")

        return jsonify({
            "message": "Unable to remove favorite"
        }), 500


# ==========================================
# 18. CONTENT-BASED RECOMMENDATION ALGORITHM
# ==========================================

def calculate_similarity(user_genres, cartoon_genres):

    if not user_genres or not cartoon_genres:
        return 0

    common_genres = user_genres.intersection(cartoon_genres)

    all_genres = user_genres.union(cartoon_genres)

    if not all_genres:
        return 0

    score = len(common_genres) / len(all_genres)

    return round(score * 100, 2)


# ==========================================
# 19. PERSONALIZED RECOMMENDATION API
# ==========================================

@app.route("/api/recommendations/<int:user_id>", methods=["GET"])
def get_recommendations(user_id):

    if user_id <= 0:

        return jsonify({
            "message": "Invalid user ID"
        }), 400

    try:

        with get_database_connection() as connection:

            user = connection.execute("""
                SELECT id FROM users WHERE id = ?
            """, (user_id,)).fetchone()

            if user is None:

                return jsonify({
                    "message": "User not found"
                }), 404

            favorite_rows = connection.execute("""
                SELECT cartoon_id
                FROM favorites
                WHERE user_id = ?
            """, (user_id,)).fetchall()

            favorite_ids = {
                row["cartoon_id"] for row in favorite_rows
            }

        if not favorite_ids:

            default_ids = [
                "doraemon",
                "shinchan",
                "tom",
                "kungfu",
                "spongebob",
                "dragonball"
            ]

            recommendations = []

            for cartoon_id in default_ids:

                cartoon = CARTOON_DATA[cartoon_id]

                recommendations.append({
                    "cartoonId": cartoon_id,
                    "name": cartoon["name"],
                    "genres": cartoon["genres"],
                    "score": 0,
                    "reason": "Popular cartoon suggestion"
                })

            return jsonify({
                "userId": user_id,
                "basedOn": [],
                "total": len(recommendations),
                "recommendations": recommendations
            }), 200

        user_genres = set()

        for favorite_id in favorite_ids:

            if favorite_id in CARTOON_DATA:

                user_genres.update(
                    CARTOON_DATA[favorite_id]["genres"]
                )

        recommendations = []

        for cartoon_id, cartoon in CARTOON_DATA.items():

            if cartoon_id in favorite_ids:
                continue

            cartoon_genres = set(cartoon["genres"])

            score = calculate_similarity(
                user_genres,
                cartoon_genres
            )

            common_genres = user_genres.intersection(
                cartoon_genres
            )

            if common_genres:

                reason = (
                    "Similar genres: "
                    + ", ".join(sorted(common_genres))
                )

            else:

                reason = "Suggested cartoon"

            recommendations.append({

                "cartoonId": cartoon_id,

                "name": cartoon["name"],

                "genres": cartoon["genres"],

                "score": score,

                "reason": reason

            })

        recommendations.sort(
            key=lambda item: item["score"],
            reverse=True
        )

        return jsonify({

            "userId": user_id,

            "basedOn": list(favorite_ids),

            "total": len(recommendations),

            "recommendations": recommendations

        }), 200

    except sqlite3.Error:

        app.logger.exception("Recommendation database error")

        return jsonify({
            "message": "Unable to generate recommendations"
        }), 500


# ==========================================
# 20. FORGOT PASSWORD API
# ==========================================

@app.route("/api/forgot-password", methods=["POST"])
def forgot_password():

    data = get_request_data()

    if data is None:

        return jsonify({
            "message": "Invalid request data"
        }), 400

    email = data.get("email")

    if not isinstance(email, str):

        return jsonify({
            "message": "Invalid email"
        }), 400

    email = email.strip().lower()

    if not email:

        return jsonify({
            "message": "Email is required"
        }), 400

    if not app.config["MAIL_USERNAME"] or not app.config["MAIL_PASSWORD"]:

        app.logger.error(
            "Gmail credentials are missing from backend/.env"
        )

        return jsonify({
            "message": "Email service is not configured"
        }), 503

    connection = get_database_connection()

    try:

        user = connection.execute("""
            SELECT id FROM users WHERE email = ?
        """, (email,)).fetchone()

        if user is None:

            return jsonify({
                "message": "If the account exists, a reset email will be sent."
            }), 200

        connection.execute("""
            DELETE FROM password_resets WHERE user_id = ?
        """, (user["id"],))

        token = secrets.token_urlsafe(32)

        token_hash = hashlib.sha256(
            token.encode()
        ).hexdigest()

        expires_at = (
            datetime.now(timezone.utc)
            + timedelta(minutes=15)
        ).isoformat()

        connection.execute("""
            INSERT INTO password_resets
            (user_id, token_hash, expires_at)
            VALUES (?, ?, ?)
        """, (user["id"], token_hash, expires_at))

        connection.commit()

    except sqlite3.Error:

        connection.rollback()

        app.logger.exception("Password reset database error")

        return jsonify({
            "message": "Database error"
        }), 500

    finally:
        connection.close()

    reset_link = (
        "http://127.0.0.1:5500/frontend/reset-password.html"
        f"?token={token}"
    )

    try:

        message = Message(
            subject="CartoonWorld - Password Reset",
            recipients=[email]
        )

        message.body = f"""
Hello,

We received a request to reset your CartoonWorld password.

Click the link below to create a new password:

{reset_link}

This link expires in 15 minutes and can only be used once.

If you did not request this, ignore this email.

CartoonWorld Team
"""

        mail.send(message)

        app.logger.info(
            "Password reset email sent successfully."
        )

    except Exception:

        app.logger.exception(
            "Could not send password reset email"
        )

        with sqlite3.connect(DATABASE) as connection:

            connection.execute("""
                DELETE FROM password_resets
                WHERE token_hash = ?
            """, (token_hash,))

        return jsonify({
            "message": "Could not send reset email. Please try again."
        }), 503

    return jsonify({
        "message": "If the account exists, a reset email will be sent."
    }), 200


# ==========================================
# 21. RESET PASSWORD API
# ==========================================

@app.route("/api/reset-password", methods=["POST"])
def reset_password():

    data = get_request_data()

    if data is None:

        return jsonify({
            "message": "Invalid request data"
        }), 400

    token = data.get("token")
    new_password = data.get("password")

    if not isinstance(token, str) or not isinstance(new_password, str):

        return jsonify({
            "message": "Invalid field values"
        }), 400

    if not token or not new_password:

        return jsonify({
            "message": "Token and new password are required"
        }), 400

    if len(new_password) < 8:

        return jsonify({
            "message": "Password must be at least 8 characters"
        }), 400

    token_hash = hashlib.sha256(
        token.encode()
    ).hexdigest()

    connection = sqlite3.connect(DATABASE)

    try:

        reset = connection.execute("""
            SELECT user_id, expires_at
            FROM password_resets
            WHERE token_hash = ?
        """, (token_hash,)).fetchone()

        if reset is None:

            return jsonify({
                "message": "Invalid or expired reset link"
            }), 400

        expiry = datetime.fromisoformat(reset[1])

        if datetime.now(timezone.utc) >= expiry:

            connection.execute("""
                DELETE FROM password_resets
                WHERE token_hash = ?
            """, (token_hash,))

            connection.commit()

            return jsonify({
                "message": "Reset link has expired. Request another one."
            }), 400

        hashed_password = generate_password_hash(new_password)

        connection.execute("""
            UPDATE users
            SET password = ?
            WHERE id = ?
        """, (hashed_password, reset[0]))

        connection.execute("""
            DELETE FROM password_resets
            WHERE user_id = ?
        """, (reset[0],))

        connection.commit()

        return jsonify({
            "message": "Password reset successfully!"
        }), 200

    except sqlite3.Error:

        connection.rollback()

        app.logger.exception("Password reset error")

        return jsonify({
            "message": "Database error"
        }), 500

    finally:
        connection.close()


# ==========================================
# 22. COMPLETE LESSON API
# ==========================================

@app.route("/api/learning/lesson-complete", methods=["POST"])
def complete_lesson():

    data = get_request_data()

    if data is None:
        return jsonify({"message": "Invalid request data"}), 400

    user_id = data.get("userId")
    age_group = data.get("ageGroup")
    subject_name = data.get("subjectName")
    lesson_name = data.get("lessonName")
    total_lessons = data.get("totalLessons")

    if not validate_learning_user(user_id):
        return jsonify({"message": "Invalid student account"}), 403

    if not validate_learning_details(age_group, subject_name):
        return jsonify({"message": "Invalid age group or subject"}), 400

    if not isinstance(lesson_name, str) or not lesson_name.strip():
        return jsonify({"message": "Lesson name is required"}), 400

    lesson_name = lesson_name.strip()

    if len(lesson_name) > 150:
        return jsonify({"message": "Lesson name is too long"}), 400

    if (
        not isinstance(total_lessons, int)
        or isinstance(total_lessons, bool)
        or total_lessons <= 0
        or total_lessons > 10000
    ):
        return jsonify({"message": "Invalid total lesson count"}), 400

    connection = None
    cursor = None

    try:

        connection = get_mysql_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            INSERT IGNORE INTO lesson_completions
            (user_id, age_group, subject_name, lesson_name)
            VALUES (%s, %s, %s, %s)
        """, (
            user_id,
            age_group,
            subject_name.strip(),
            lesson_name
        ))

        cursor.execute("""
            SELECT COUNT(*) AS completed
            FROM lesson_completions
            WHERE user_id = %s
              AND age_group = %s
              AND subject_name = %s
        """, (
            user_id,
            age_group,
            subject_name.strip()
        ))

        completed_lessons = cursor.fetchone()["completed"]

        progress_percentage = calculate_progress(
            completed_lessons,
            total_lessons
        )

        cursor.execute("""
            INSERT INTO student_progress (
                user_id,
                age_group,
                subject_name,
                completed_lessons,
                total_lessons,
                progress_percentage
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                completed_lessons = VALUES(completed_lessons),
                total_lessons = VALUES(total_lessons),
                progress_percentage = VALUES(progress_percentage)
        """, (
            user_id,
            age_group,
            subject_name.strip(),
            completed_lessons,
            total_lessons,
            progress_percentage
        ))

        connection.commit()

        return jsonify({

            "message": "Lesson progress saved successfully",

            "userId": user_id,

            "ageGroup": age_group,

            "subjectName": subject_name,

            "lessonName": lesson_name,

            "completedLessons": completed_lessons,

            "totalLessons": total_lessons,

            "progressPercentage": progress_percentage

        }), 200

    except mysql.connector.Error:

        if connection:
            connection.rollback()

        app.logger.exception("Lesson completion MySQL error")

        return jsonify({
            "message": "Unable to save lesson progress"
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 23. STUDENT PROGRESS API
# ==========================================

@app.route("/api/learning/progress/<int:user_id>", methods=["GET"])
def get_student_progress(user_id):

    if not validate_learning_user(user_id):
        return jsonify({"message": "Invalid student account"}), 403

    connection = None
    cursor = None

    try:

        connection = get_mysql_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                age_group,
                subject_name,
                completed_lessons,
                total_lessons,
                progress_percentage,
                last_updated
            FROM student_progress
            WHERE user_id = %s
            ORDER BY age_group, subject_name
        """, (user_id,))

        progress = cursor.fetchall()

        total_completed = sum(
            row["completed_lessons"] for row in progress
        )

        total_lessons = sum(
            row["total_lessons"] for row in progress
        )

        overall_percentage = calculate_progress(
            total_completed,
            total_lessons
        )

        return jsonify({

            "userId": user_id,

            "totalCompletedLessons": total_completed,

            "totalLessons": total_lessons,

            "overallProgress": overall_percentage,

            "subjects": progress

        }), 200

    except mysql.connector.Error:

        app.logger.exception("Student progress MySQL error")

        return jsonify({
            "message": "Unable to fetch student progress"
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 24. SAVE QUIZ ATTEMPT API
# ==========================================

@app.route("/api/learning/quiz-attempt", methods=["POST"])
def save_quiz_attempt():

    data = get_request_data()

    if data is None:
        return jsonify({"message": "Invalid request data"}), 400

    user_id = data.get("userId")
    age_group = data.get("ageGroup")
    subject_name = data.get("subjectName")
    difficulty = data.get("difficulty")
    total_questions = data.get("totalQuestions")
    correct_answers = data.get("correctAnswers")
    time_taken = data.get("timeTaken", 0)

    if not validate_learning_user(user_id):
        return jsonify({"message": "Invalid student account"}), 403

    if not validate_learning_details(age_group, subject_name):
        return jsonify({"message": "Invalid age group or subject"}), 400

    if difficulty not in VALID_DIFFICULTIES:
        return jsonify({"message": "Invalid quiz difficulty"}), 400

    if (
        not isinstance(total_questions, int)
        or isinstance(total_questions, bool)
        or total_questions <= 0
        or total_questions > 500
    ):
        return jsonify({"message": "Invalid total question count"}), 400

    if (
        not isinstance(correct_answers, int)
        or isinstance(correct_answers, bool)
        or correct_answers < 0
        or correct_answers > total_questions
    ):
        return jsonify({"message": "Invalid correct answer count"}), 400

    if (
        not isinstance(time_taken, int)
        or isinstance(time_taken, bool)
        or time_taken < 0
        or time_taken > 86400
    ):
        return jsonify({"message": "Invalid time taken"}), 400

    score_percentage = round(
        (correct_answers / total_questions) * 100,
        2
    )

    connection = None
    cursor = None

    try:

        connection = get_mysql_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO quiz_attempts (
                user_id,
                age_group,
                subject_name,
                difficulty,
                total_questions,
                correct_answers,
                score_percentage,
                time_taken
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            user_id,
            age_group,
            subject_name.strip(),
            difficulty,
            total_questions,
            correct_answers,
            score_percentage,
            time_taken
        ))

        attempt_id = cursor.lastrowid

        connection.commit()

        return jsonify({

            "message": "Quiz result saved successfully",

            "attemptId": attempt_id,

            "userId": user_id,

            "totalQuestions": total_questions,

            "correctAnswers": correct_answers,

            "scorePercentage": score_percentage,

            "difficulty": difficulty,

            "timeTaken": time_taken

        }), 201

    except mysql.connector.Error:

        if connection:
            connection.rollback()

        app.logger.exception("Quiz attempt MySQL error")

        return jsonify({
            "message": "Unable to save quiz result"
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 25. QUIZ HISTORY API
# ==========================================

@app.route("/api/learning/quiz-history/<int:user_id>", methods=["GET"])
def get_quiz_history(user_id):

    if not validate_learning_user(user_id):
        return jsonify({"message": "Invalid student account"}), 403

    connection = None
    cursor = None

    try:

        connection = get_mysql_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                age_group,
                subject_name,
                difficulty,
                total_questions,
                correct_answers,
                score_percentage,
                time_taken,
                attempted_at
            FROM quiz_attempts
            WHERE user_id = %s
            ORDER BY attempted_at DESC
        """, (user_id,))

        attempts = cursor.fetchall()

        return jsonify({

            "userId": user_id,

            "totalAttempts": len(attempts),

            "attempts": attempts

        }), 200

    except mysql.connector.Error:

        app.logger.exception("Quiz history MySQL error")

        return jsonify({
            "message": "Unable to fetch quiz history"
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 26. LEARNING DASHBOARD API
# ==========================================

@app.route("/api/learning/dashboard/<int:user_id>", methods=["GET"])
def get_learning_dashboard(user_id):

    if not validate_learning_user(user_id):
        return jsonify({"message": "Invalid student account"}), 403

    connection = None
    cursor = None

    try:

        connection = get_mysql_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                COUNT(*) AS total_attempts,
                COALESCE(AVG(score_percentage), 0) AS average_score,
                COALESCE(MAX(score_percentage), 0) AS best_score
            FROM quiz_attempts
            WHERE user_id = %s
        """, (user_id,))

        quiz_summary = cursor.fetchone()

        cursor.execute("""
            SELECT
                COUNT(*) AS completed_subjects,
                COALESCE(SUM(completed_lessons), 0) AS completed_lessons,
                COALESCE(SUM(total_lessons), 0) AS total_lessons
            FROM student_progress
            WHERE user_id = %s
        """, (user_id,))

        progress_summary = cursor.fetchone()

        overall_progress = calculate_progress(
            int(progress_summary["completed_lessons"]),
            int(progress_summary["total_lessons"])
        )

        return jsonify({

            "userId": user_id,

            "progress": {
                "completedSubjects": progress_summary["completed_subjects"],
                "completedLessons": int(progress_summary["completed_lessons"]),
                "totalLessons": int(progress_summary["total_lessons"]),
                "overallPercentage": overall_progress
            },

            "quizzes": {
                "totalAttempts": quiz_summary["total_attempts"],
                "averageScore": round(float(quiz_summary["average_score"]), 2),
                "bestScore": round(float(quiz_summary["best_score"]), 2)
            }

        }), 200

    except mysql.connector.Error:

        app.logger.exception("Learning dashboard MySQL error")

        return jsonify({
            "message": "Unable to fetch learning dashboard"
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 27. START SERVER
# ==========================================

if __name__ == "__main__":

    create_database()

    print("\n================================")
    print("       CARTOONWORLD BACKEND")
    print("================================")

    print(
        "Gmail username configured:",
        bool(app.config["MAIL_USERNAME"])
    )

    print(
        "Gmail password configured:",
        bool(app.config["MAIL_PASSWORD"])
    )

    print(
        "YouTube API key configured:",
        bool(YOUTUBE_API_KEY)
    )

    print("SMTP Server: smtp.gmail.com")
    print("SMTP Port: 465 (SSL)")

    try:

        create_learning_tables()

        print("MySQL learning database: Connected")
        print("Learning tables: Ready")

    except mysql.connector.Error:

        app.logger.exception(
            "Could not initialize MySQL learning tables"
        )

        print("MySQL learning database: Connection failed")
         
        print(app.url_map)
    app.run(debug=True)