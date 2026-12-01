
// ==========================================
// CARTOONWORLD - LEARNING ZONE
// COMPLETE JAVASCRIPT
// PART 1: LEARNING DATA AND BASIC SETUP
// ==========================================

const learningData = {
    "1-4": {
        heading: "🧸 Little Learners",
        description: "Let's explore colours, numbers, animals and sounds!",
        subjects: [
            { icon: "🔤", name: "ABC Learning", description: "Discover letters from A to Z." },
            { icon: "🔢", name: "Numbers", description: "Learn numbers and counting." },
            { icon: "🎨", name: "Colours and Shapes", description: "Explore colours and shapes." },
            { icon: "🐘", name: "Animals", description: "Discover different animals." },
            { icon: "🍎", name: "Fruits and Vegetables", description: "Learn about healthy foods." },
            { icon: "🎵", name: "Rhymes and Sounds", description: "Enjoy rhymes and sounds." }
        ]
    },

    "5-8": {
        heading: "🌟 Young Explorers",
        description: "Learn English, mathematics, science and more!",
        subjects: [
            { icon: "📖", name: "English", description: "Learn new words and meanings." },
            { icon: "➗", name: "Mathematics", description: "Practice mathematical questions." },
            { icon: "🔬", name: "Science", description: "Explore the world of science." },
            { icon: "🌍", name: "General Knowledge", description: "Discover interesting facts." },
            { icon: "🧩", name: "Puzzles", description: "Improve your thinking skills." }
        ]
    },

    "9-12": {
        heading: "🚀 Smart Learners",
        description: "Challenge yourself with exciting learning activities!",
        subjects: [
            { icon: "📝", name: "English Grammar", description: "Improve your grammar skills." },
            { icon: "📐", name: "Mathematics", description: "Practice advanced mathematics." },
            { icon: "🔭", name: "Science and Technology", description: "Explore science and technology." },
            { icon: "🌎", name: "Geography and History", description: "Discover our world and its past." },
            { icon: "💡", name: "General Knowledge", description: "Expand your knowledge." },
            { icon: "🧠", name: "Logical Reasoning", description: "Develop logical thinking." }
        ]
    }
};

// ==========================================
// BASIC SETUP
// ==========================================

function getElement(id) {
    return document.getElementById(id);
}

let currentAgeGroup = "";
let currentLessonIndex = 0;

let activeLessonActivityId = null;
let lessonStartRequest = null;

let mathScore = 0;
let puzzleScore = 0;
let grammarScore = 0;
let advancedMathScore = 0;


let currentMathQuestion = 0;
let currentPuzzleQuestion = 0;
let currentGrammarQuestion = 0;
let currentAdvancedMathQuestion = 0;

async function startLessonTracking(subjectName, lessonName) {

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/learning/lesson-start",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ageGroup: currentAgeGroup,
                    subjectName: subjectName,
                    lessonName: lessonName
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to start lesson tracking.");
        }

        activeLessonActivityId = result.activityId;

        console.log("Lesson tracking started:", result);

    } catch (error) {
        console.error("Lesson tracking start error:", error);
    }
}
async function stopLessonTracking() {

    if (!activeLessonActivityId) {
        return;
    }

    const activityId = activeLessonActivityId;
    activeLessonActivityId = null;

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/learning/lesson-stop",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    activityId: activityId
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to stop lesson tracking.");
        }

        console.log("Lesson tracking stopped:", result);

    } catch (error) {
        console.error("Lesson tracking stop error:", error);
    }
}

async function saveLessonProgress(subjectName, lessonName, totalLessons) {
    const userId = sessionStorage.getItem("userId");

    if (!userId) {
        console.error("User ID not found. Please log in again.");
        return;
    }

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/learning/lesson-complete",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: Number(userId),
                    ageGroup: currentAgeGroup,
                    subjectName: subjectName,
                    lessonName: lessonName,
                    totalLessons: totalLessons
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Progress could not be saved.");
        }

        console.log("Lesson progress saved:", result);
        await stopLessonTracking();

    } catch (error) {
        console.error("Progress saving error:", error);
    }
}

// ==========================================
// PART 2: LEARNING CONTENT DATA
// AGE GROUP: 1-4
// ==========================================

// ==========================================
// 1. ABC LEARNING
// ==========================================

const alphabetData = [
    { letter: "A", word: "Apple", emoji: "🍎", description: "A is for Apple." },
    { letter: "B", word: "Ball", emoji: "⚽", description: "B is for Ball." },
    { letter: "C", word: "Cat", emoji: "🐱", description: "C is for Cat." },
    { letter: "D", word: "Dog", emoji: "🐶", description: "D is for Dog." },
    { letter: "E", word: "Elephant", emoji: "🐘", description: "E is for Elephant." },
    { letter: "F", word: "Fish", emoji: "🐟", description: "F is for Fish." },
    { letter: "G", word: "Grapes", emoji: "🍇", description: "G is for Grapes." },
    { letter: "H", word: "House", emoji: "🏠", description: "H is for House." },
    { letter: "I", word: "Ice Cream", emoji: "🍦", description: "I is for Ice Cream." },
    { letter: "J", word: "Juice", emoji: "🧃", description: "J is for Juice." },
    { letter: "K", word: "Kite", emoji: "🪁", description: "K is for Kite." },
    { letter: "L", word: "Lion", emoji: "🦁", description: "L is for Lion." },
    { letter: "M", word: "Mango", emoji: "🥭", description: "M is for Mango." },
    { letter: "N", word: "Nest", emoji: "🪺", description: "N is for Nest." },
    { letter: "O", word: "Orange", emoji: "🍊", description: "O is for Orange." },
    { letter: "P", word: "Parrot", emoji: "🦜", description: "P is for Parrot." },
    { letter: "Q", word: "Queen", emoji: "👑", description: "Q is for Queen." },
    { letter: "R", word: "Rabbit", emoji: "🐰", description: "R is for Rabbit." },
    { letter: "S", word: "Sun", emoji: "☀️", description: "S is for Sun." },
    { letter: "T", word: "Tiger", emoji: "🐯", description: "T is for Tiger." },
    { letter: "U", word: "Umbrella", emoji: "☂️", description: "U is for Umbrella." },
    { letter: "V", word: "Van", emoji: "🚐", description: "V is for Van." },
    { letter: "W", word: "Watch", emoji: "⌚", description: "W is for Watch." },
    { letter: "X", word: "Xylophone", emoji: "🎼", description: "X is for Xylophone." },
    { letter: "Y", word: "Yo-yo", emoji: "🪀", description: "Y is for Yo-yo." },
    { letter: "Z", word: "Zebra", emoji: "🦓", description: "Z is for Zebra." }
];

// ==========================================
// 2. NUMBERS
// ==========================================

const numbersData = [
    { number: 1, word: "One", emoji: "☝️", description: "One is the first number." },
    { number: 2, word: "Two", emoji: "✌️", description: "Two means a pair." },
    { number: 3, word: "Three", emoji: "3️⃣", description: "Let's count three objects." },
    { number: 4, word: "Four", emoji: "4️⃣", description: "Four is two plus two." },
    { number: 5, word: "Five", emoji: "🖐️", description: "We have five fingers on one hand." },
    { number: 6, word: "Six", emoji: "6️⃣", description: "Let's count up to six." },
    { number: 7, word: "Seven", emoji: "7️⃣", description: "Seven days make one week." },
    { number: 8, word: "Eight", emoji: "8️⃣", description: "Let's count up to eight." },
    { number: 9, word: "Nine", emoji: "9️⃣", description: "Nine comes before ten." },
    { number: 10, word: "Ten", emoji: "🔟", description: "Ten is a double-digit number." }
];

// ==========================================
// 3. COLOURS AND SHAPES
// ==========================================

const coloursShapesData = [
    { name: "Red", type: "Colour", emoji: "🔴", description: "Red is the colour of apples." },
    { name: "Blue", type: "Colour", emoji: "🔵", description: "Blue is the colour of the sky." },
    { name: "Yellow", type: "Colour", emoji: "🟡", description: "Yellow is the colour of sunshine." },
    { name: "Green", type: "Colour", emoji: "🟢", description: "Green is the colour of many leaves." },
    { name: "Orange", type: "Colour", emoji: "🟠", description: "Orange is the colour of an orange fruit." },
    { name: "Purple", type: "Colour", emoji: "🟣", description: "Purple is a beautiful colour." },
    { name: "Circle", type: "Shape", emoji: "⚪", description: "A circle is round." },
    { name: "Square", type: "Shape", emoji: "🟦", description: "A square has four equal sides." },
    { name: "Triangle", type: "Shape", emoji: "🔺", description: "A triangle has three sides." },
    { name: "Rectangle", type: "Shape", emoji: "▭", description: "A rectangle has four sides." },
    { name: "Star", type: "Shape", emoji: "⭐", description: "A star has points." },
    { name: "Heart", type: "Shape", emoji: "❤️", description: "A heart is a lovely shape." }
];

// ==========================================
// 4. ANIMALS
// ==========================================

const animalsData = [
    { name: "Lion", category: "Wild Animal", emoji: "🦁", sound: "Roar!", description: "A lion is known as the king of the jungle." },
    { name: "Elephant", category: "Wild Animal", emoji: "🐘", sound: "Trumpet!", description: "An elephant has a long trunk." },
    { name: "Tiger", category: "Wild Animal", emoji: "🐯", sound: "Growl!", description: "A tiger has beautiful stripes." },
    { name: "Monkey", category: "Wild Animal", emoji: "🐒", sound: "Chatter!", description: "A monkey can climb trees." },
    { name: "Cow", category: "Farm Animal", emoji: "🐄", sound: "Moo!", description: "A cow gives us milk." },
    { name: "Dog", category: "Pet Animal", emoji: "🐶", sound: "Woof!", description: "A dog is a friendly pet." },
    { name: "Cat", category: "Pet Animal", emoji: "🐱", sound: "Meow!", description: "A cat likes to play." },
    { name: "Horse", category: "Farm Animal", emoji: "🐴", sound: "Neigh!", description: "A horse can run fast." },
    { name: "Duck", category: "Bird", emoji: "🦆", sound: "Quack!", description: "A duck can swim in water." },
    { name: "Sheep", category: "Farm Animal", emoji: "🐑", sound: "Baa!", description: "A sheep has soft wool." }
];

// ==========================================
// 5. FRUITS AND VEGETABLES
// ==========================================

const fruitsVegetablesData = [
    { name: "Apple", type: "Fruit", emoji: "🍎", description: "An apple is a sweet and crunchy fruit." },
    { name: "Banana", type: "Fruit", emoji: "🍌", description: "A banana is a soft yellow fruit." },
    { name: "Mango", type: "Fruit", emoji: "🥭", description: "Mango is a popular summer fruit." },
    { name: "Orange", type: "Fruit", emoji: "🍊", description: "An orange is juicy and rich in vitamin C." },
    { name: "Grapes", type: "Fruit", emoji: "🍇", description: "Grapes grow in bunches." },
    { name: "Watermelon", type: "Fruit", emoji: "🍉", description: "Watermelon contains lots of water." },
    { name: "Carrot", type: "Vegetable", emoji: "🥕", description: "A carrot is an orange vegetable." },
    { name: "Tomato", type: "Vegetable", emoji: "🍅", description: "Tomatoes are used in many dishes." },
    { name: "Potato", type: "Vegetable", emoji: "🥔", description: "Potatoes can be cooked in many ways." },
    { name: "Broccoli", type: "Vegetable", emoji: "🥦", description: "Broccoli is a green vegetable." }
];

// ==========================================
// 6. RHYMES AND SOUNDS
// ==========================================

const rhymesSoundsData = [
    {
        name: "Little Star",
        category: "Original Rhyme",
        emoji: "⭐",
        sound: "Twinkle, little star, shine from afar!",
        description: "A little star shines brightly in the night sky."
    },
    {
        name: "Happy Rain",
        category: "Original Rhyme",
        emoji: "🌧️",
        sound: "Rain drops fall, splash on the wall!",
        description: "Rain gives water to plants and trees."
    },
    {
        name: "Busy Bee",
        category: "Original Rhyme",
        emoji: "🐝",
        sound: "Busy bee, fly near the tree!",
        description: "Bees collect nectar from flowers."
    },
    {
        name: "Little Bird",
        category: "Original Rhyme",
        emoji: "🐦",
        sound: "Little bird, sing your song!",
        description: "Birds use their voices to communicate."
    }
];

// ==========================================
// PART 3: AGE GROUP 5-8 LEARNING DATA
// ==========================================

// ==========================================
// 1. ENGLISH VOCABULARY
// ==========================================

const englishData = [
    {
        word: "Beautiful",
        category: "Adjective",
        emoji: "🌸",
        pronunciation: "BYOO-ti-ful",
        meaning: "Something that looks very nice.",
        example: "The flower is beautiful."
    },
    {
        word: "Brave",
        category: "Adjective",
        emoji: "🦁",
        pronunciation: "BRAYV",
        meaning: "Someone who faces challenges with courage.",
        example: "The brave child helped a friend."
    },
    {
        word: "Happy",
        category: "Feeling",
        emoji: "😊",
        pronunciation: "HAP-ee",
        meaning: "Feeling joyful or pleased.",
        example: "I am happy today."
    },
    {
        word: "Honest",
        category: "Adjective",
        emoji: "🤝",
        pronunciation: "ON-ist",
        meaning: "Someone who tells the truth.",
        example: "An honest person tells the truth."
    },
    {
        word: "Curious",
        category: "Adjective",
        emoji: "🔍",
        pronunciation: "KYOOR-ee-us",
        meaning: "Wanting to learn or know something.",
        example: "The curious student asked a question."
    },
    {
        word: "Kind",
        category: "Adjective",
        emoji: "❤️",
        pronunciation: "KYND",
        meaning: "Being friendly and helpful.",
        example: "Be kind to everyone."
    }
];

// ==========================================
// 2. MATHEMATICS QUESTIONS
// ==========================================

const mathematicsData = [
    {
        topic: "Addition",
        question: "What is 5 + 3?",
        options: ["6", "7", "8", "9"],
        answer: "8",
        explanation: "5 + 3 = 8."
    },
    {
        topic: "Subtraction",
        question: "What is 10 - 4?",
        options: ["4", "5", "6", "7"],
        answer: "6",
        explanation: "10 - 4 = 6."
    },
    {
        topic: "Multiplication",
        question: "What is 4 × 3?",
        options: ["7", "10", "12", "14"],
        answer: "12",
        explanation: "4 × 3 = 12."
    },
    {
        topic: "Division",
        question: "What is 12 ÷ 3?",
        options: ["2", "3", "4", "6"],
        answer: "4",
        explanation: "12 ÷ 3 = 4."
    },
    {
        topic: "Numbers",
        question: "Which number comes after 49?",
        options: ["48", "50", "51", "59"],
        answer: "50",
        explanation: "50 comes after 49."
    },
    {
        topic: "Shapes",
        question: "How many sides does a triangle have?",
        options: ["2", "3", "4", "5"],
        answer: "3",
        explanation: "A triangle has three sides."
    }
];

// ==========================================
// 3. SCIENCE ACTIVITIES
// ==========================================

const scienceData = [
    {
        name: "Sun",
        category: "Space",
        emoji: "☀️",
        description: "The Sun is a star that gives Earth light and heat."
    },
    {
        name: "Earth",
        category: "Planet",
        emoji: "🌍",
        description: "Earth is the planet where we live."
    },
    {
        name: "Water",
        category: "Nature",
        emoji: "💧",
        description: "Water is essential for people, plants and animals."
    },
    {
        name: "Plants",
        category: "Living Things",
        emoji: "🌱",
        description: "Plants need sunlight, water and air to grow."
    },
    {
        name: "Human Heart",
        category: "Human Body",
        emoji: "❤️",
        description: "The heart pumps blood around the body."
    },
    {
        name: "Butterfly",
        category: "Insects",
        emoji: "🦋",
        description: "A butterfly begins life as a caterpillar."
    }
];

// ==========================================
// 4. GENERAL KNOWLEDGE QUESTIONS
// ==========================================

const generalKnowledgeData = [
    {
        question: "What is the capital of India?",
        options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
        answer: "New Delhi",
        explanation: "New Delhi is the capital of India."
    },
    {
        question: "How many days are there in a week?",
        options: ["5", "6", "7", "8"],
        answer: "7",
        explanation: "There are seven days in a week."
    },
    {
        question: "Which animal is known as the king of the jungle?",
        options: ["Elephant", "Lion", "Tiger", "Bear"],
        answer: "Lion",
        explanation: "The lion is popularly called the king of the jungle."
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Earth", "Venus", "Mars", "Jupiter"],
        answer: "Mars",
        explanation: "Mars is called the Red Planet."
    },
    {
        question: "Which is the largest ocean?",
        options: ["Indian Ocean", "Atlantic Ocean", "Arctic Ocean", "Pacific Ocean"],
        answer: "Pacific Ocean",
        explanation: "The Pacific Ocean is the largest ocean on Earth."
    }
];

// ==========================================
// 5. PUZZLES
// ==========================================

const puzzlesData = [
    {
        category: "Number Puzzle",
        question: "What comes next: 2, 4, 6, 8, __?",
        options: ["9", "10", "11", "12"],
        answer: "10",
        explanation: "The numbers increase by 2 each time."
    },
    {
        category: "Animal Puzzle",
        question: "Which animal has a long trunk?",
        options: ["Lion", "Elephant", "Rabbit", "Cat"],
        answer: "Elephant",
        explanation: "An elephant has a long trunk."
    },
    {
        category: "Logic Puzzle",
        question: "Which one is different?",
        options: ["Apple", "Mango", "Banana", "Carrot"],
        answer: "Carrot",
        explanation: "Carrot is a vegetable; the others are fruits."
    },
    {
        category: "Shape Puzzle",
        question: "Which shape has no corners?",
        options: ["Square", "Triangle", "Circle", "Rectangle"],
        answer: "Circle",
        explanation: "A circle has no corners."
    },
    {
        category: "Number Puzzle",
        question: "What is half of 20?",
        options: ["5", "10", "15", "20"],
        answer: "10",
        explanation: "20 divided by 2 equals 10."
    }
];

// ==========================================
// PART 4: AGE GROUP 9-12 LEARNING DATA
// ==========================================

// ==========================================
// 1. ENGLISH GRAMMAR
// ==========================================

const englishGrammarData = [
    {
        topic: "Nouns",
        question: "Which word is a noun?",
        options: ["Run", "Beautiful", "Teacher", "Quickly"],
        answer: "Teacher",
        explanation: "A noun is a naming word. Teacher names a person."
    },
    {
        topic: "Verbs",
        question: "Identify the verb: The boy plays football.",
        options: ["Boy", "Plays", "Football", "The"],
        answer: "Plays",
        explanation: "A verb describes an action. Plays is the action."
    },
    {
        topic: "Adjectives",
        question: "Which word is an adjective?",
        options: ["Beautiful", "Jump", "School", "Slowly"],
        answer: "Beautiful",
        explanation: "An adjective describes a noun."
    },
    {
        topic: "Tenses",
        question: "Choose the correct sentence.",
        options: [
            "She go to school.",
            "She goes to school.",
            "She going school.",
            "She gone to school."
        ],
        answer: "She goes to school.",
        explanation: "With she, we use goes in the simple present tense."
    },
    {
        topic: "Pronouns",
        question: "Which word is a pronoun?",
        options: ["Table", "They", "Happy", "Write"],
        answer: "They",
        explanation: "A pronoun replaces a noun."
    }
];

// ==========================================
// 2. ADVANCED MATHEMATICS
// ==========================================

const advancedMathematicsData = [
    {
        topic: "Algebra",
        question: "If x + 5 = 12, what is x?",
        options: ["5", "6", "7", "8"],
        answer: "7",
        explanation: "Subtract 5 from both sides. x = 12 - 5 = 7."
    },
    {
        topic: "Fractions",
        question: "What is 1/2 + 1/4?",
        options: ["1/4", "2/4", "3/4", "1"],
        answer: "3/4",
        explanation: "1/2 is 2/4, so 2/4 + 1/4 = 3/4."
    },
    {
        topic: "Percentage",
        question: "What is 25% of 200?",
        options: ["25", "40", "50", "75"],
        answer: "50",
        explanation: "25% of 200 = (25/100) × 200 = 50."
    },
    {
        topic: "Geometry",
        question: "What is the sum of the angles in a triangle?",
        options: ["90°", "180°", "270°", "360°"],
        answer: "180°",
        explanation: "The interior angles of a triangle add up to 180°."
    },
    {
        topic: "Area",
        question: "What is the area of a rectangle with length 8 cm and width 4 cm?",
        options: ["12 cm²", "24 cm²", "32 cm²", "36 cm²"],
        answer: "32 cm²",
        explanation: "Area = length × width = 8 × 4 = 32 cm²."
    }
];

// ==========================================
// 3. SCIENCE AND TECHNOLOGY
// ==========================================

const advancedScienceData = [
    {
        question: "Which gas do plants absorb during photosynthesis?",
        options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"],
        answer: "Carbon dioxide",
        explanation: "Plants absorb carbon dioxide during photosynthesis."
    },
    {
        question: "Which part of a computer is called its brain?",
        options: ["Monitor", "Keyboard", "CPU", "Mouse"],
        answer: "CPU",
        explanation: "The CPU processes instructions and data."
    },
    {
        question: "What force pulls objects towards Earth?",
        options: ["Friction", "Gravity", "Magnetism", "Electricity"],
        answer: "Gravity",
        explanation: "Gravity attracts objects towards Earth."
    },
    {
        question: "Which organ helps humans breathe?",
        options: ["Heart", "Lungs", "Stomach", "Kidney"],
        answer: "Lungs",
        explanation: "The lungs help us breathe."
    },
    {
        question: "What is H2O commonly known as?",
        options: ["Oxygen", "Salt", "Water", "Carbon dioxide"],
        answer: "Water",
        explanation: "H2O is the chemical formula for water."
    }
];

// ==========================================
// 4. GEOGRAPHY AND HISTORY
// ==========================================

const geographyHistoryData = [
    {
        question: "Which is the largest continent?",
        options: ["Africa", "Asia", "Europe", "Australia"],
        answer: "Asia",
        explanation: "Asia is the largest continent by area."
    },
    {
        question: "Which is the highest mountain in the world?",
        options: ["K2", "Mount Everest", "Kangchenjunga", "Makalu"],
        answer: "Mount Everest",
        explanation: "Mount Everest is the highest mountain above sea level."
    },
    {
        question: "Who was the first Prime Minister of India?",
        options: [
            "Mahatma Gandhi",
            "Jawaharlal Nehru",
            "Sardar Patel",
            "Dr. Rajendra Prasad"
        ],
        answer: "Jawaharlal Nehru",
        explanation: "Jawaharlal Nehru was India's first Prime Minister."
    },
    {
        question: "In which year did India become independent?",
        options: ["1942", "1945", "1947", "1950"],
        answer: "1947",
        explanation: "India became independent on 15 August 1947."
    },
    {
        question: "Which is the largest hot desert in the world?",
        options: ["Thar", "Sahara", "Gobi", "Kalahari"],
        answer: "Sahara",
        explanation: "The Sahara is the world's largest hot desert."
    }
];

// ==========================================
// 5. GENERAL KNOWLEDGE
// ==========================================

const advancedGeneralKnowledgeData = [
    {
        question: "How many colours are traditionally listed in a rainbow?",
        options: ["5", "6", "7", "8"],
        answer: "7",
        explanation: "A rainbow is traditionally described as having seven colours."
    },
    {
        question: "Which organisation is responsible for the Olympic Games?",
        options: ["FIFA", "IOC", "WHO", "UNESCO"],
        answer: "IOC",
        explanation: "The International Olympic Committee organises the Olympic Games."
    },
    {
        question: "Which is the smallest prime number?",
        options: ["0", "1", "2", "3"],
        answer: "2",
        explanation: "Two is the smallest prime number."
    },
    {
        question: "Which language is widely used for web page structure?",
        options: ["HTML", "SQL", "Python", "Java"],
        answer: "HTML",
        explanation: "HTML structures the content of web pages."
    }
];

// ==========================================
// 6. LOGICAL REASONING
// ==========================================

const logicalReasoningData = [
    {
        question: "Complete the pattern: 5, 10, 15, 20, __",
        options: ["22", "25", "30", "35"],
        answer: "25",
        explanation: "Each number increases by 5."
    },
    {
        question: "Which number does not belong: 2, 4, 6, 9, 10?",
        options: ["2", "4", "6", "9"],
        answer: "9",
        explanation: "The other numbers are even. Nine is odd."
    },
    {
        question: "If all roses are flowers, which statement is correct?",
        options: [
            "All flowers are roses.",
            "Roses are flowers.",
            "No roses are flowers.",
            "All flowers are trees."
        ],
        answer: "Roses are flowers.",
        explanation: "This follows directly from the given statement."
    },
    {
        question: "Complete the pattern: A, C, E, G, __",
        options: ["H", "I", "J", "K"],
        answer: "I",
        explanation: "The pattern skips one letter each time."
    },
    {
        question: "If today is Monday, what day will it be after 3 days?",
        options: ["Tuesday", "Wednesday", "Thursday", "Friday"],
        answer: "Thursday",
        explanation: "Tuesday is 1 day, Wednesday is 2 days, Thursday is 3 days later."
    }
];

// ==========================================
// PART 5: AGE SELECTION AND NAVIGATION
// ==========================================

// ==========================================
// HIDE ALL LESSON SECTIONS
// ==========================================

function hideAllLessons() {
    const lessonIds = [
        "lessonSection",
        "numbersSection",
        "coloursSection",
        "animalsSection",
        "fruitsSection",
        "rhymesSection",
        "englishSection",
        "mathematicsSection",
        "scienceSection",
        "generalKnowledgeSection",
        "puzzlesSection",
        "englishGrammarSection",
        "advancedMathematicsSection",
        "advancedScienceSection",
        "geographyHistorySection",
        "advancedGeneralKnowledgeSection",
        "logicalReasoningSection"
    ];

    lessonIds.forEach(id => {
        const section = getElement(id);
        if (section) section.hidden = true;
    });
}

// ==========================================
// SELECT AGE GROUP
// ==========================================

function selectAge(ageGroup) {
    const selectedData = learningData[ageGroup];

    if (!selectedData) {
        console.error("Age group not found:", ageGroup);
        return;
    }

    currentAgeGroup = ageGroup;

    hideAllLessons();

    const ageSection = document.querySelector(".age-section");
    const activitiesSection = getElement("activitiesSection");
    const activityHeading = getElement("activityHeading");
    const activityDescription = getElement("activityDescription");
    const subjectCards = getElement("subjectCards");

    if (!ageSection || !activitiesSection || !subjectCards) {
        console.error("Required age selection HTML elements are missing.");
        return;
    }

    ageSection.hidden = true;
    activitiesSection.hidden = false;

    if (activityHeading) {
        activityHeading.textContent = selectedData.heading;
    }

    if (activityDescription) {
        activityDescription.textContent = selectedData.description;
    }

    subjectCards.innerHTML = "";

    selectedData.subjects.forEach(subject => {
        const card = document.createElement("div");
        card.className = "subject-card";

        const button = document.createElement("button");
        button.className = "subject-button";
        button.type = "button";

        button.innerHTML = `
            <span class="subject-icon">${subject.icon}</span>
            <h3>${subject.name}</h3>
            <p>${subject.description}</p>
            <span>Explore Now →</span>
        `;

        button.addEventListener("click", () => {
            openSelectedSubject(ageGroup, subject.name);
        });

        card.appendChild(button);
        subjectCards.appendChild(card);
    });

    activitiesSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// OPEN SELECTED SUBJECT
// ==========================================

function openSelectedSubject(ageGroup, subjectName) {
    hideAllLessons();

    const activitiesSection = getElement("activitiesSection");

    if (activitiesSection) {
        activitiesSection.hidden = true;
    }

    const subjectFunctions = {
        "1-4": {
            "ABC Learning": openAlphabetLesson,
            "Numbers": openNumbersLesson,
            "Colours and Shapes": openColoursLesson,
            "Animals": openAnimalsLesson,
            "Fruits and Vegetables": openFruitsLesson,
            "Rhymes and Sounds": openRhymesLesson
        },

        "5-8": {
            "English": openEnglishLesson,
            "Mathematics": openMathematicsLesson,
            "Science": openScienceLesson,
            "General Knowledge": openGeneralKnowledgeLesson,
            "Puzzles": openPuzzlesLesson
        },

        "9-12": {
            "English Grammar": openGrammarLesson,
            "Mathematics": openAdvancedMathematicsLesson,
            "Science and Technology": openAdvancedScienceLesson,
            "Geography and History": openGeographyHistoryLesson,
            "General Knowledge": openAdvancedGeneralKnowledgeLesson,
            "Logical Reasoning": openLogicalReasoningLesson
        }
    };

    const selectedFunction = subjectFunctions[ageGroup]?.[subjectName];

    if (typeof selectedFunction === "function") {
        selectedFunction();
    } else {
        if (activitiesSection) activitiesSection.hidden = false;
        alert("This lesson is not available yet.");
        console.error("Subject function not found:", ageGroup, subjectName);
    }
}

// ==========================================
// BACK TO AGE SELECTION
// ==========================================

async function backToAgeSelection() {

    await stopLessonTracking();

    hideAllLessons();

    const activitiesSection = getElement("activitiesSection");
    const ageSection = document.querySelector(".age-section");

    if (activitiesSection) activitiesSection.hidden = true;

    if (ageSection) {
        ageSection.hidden = false;
        ageSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// ==========================================
// BACK TO SUBJECT SELECTION
// ==========================================
async function backToSubjects() {

    await stopLessonTracking();

    hideAllLessons();

    const activitiesSection = getElement("activitiesSection");

    if (activitiesSection) {
        activitiesSection.hidden = false;
        activitiesSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// ==========================================
// OPEN A LESSON SECTION
// ==========================================

function openLessonSection(sectionId) {
    hideAllLessons();

    const section = getElement(sectionId);

    if (!section) {
        console.error("Lesson section not found:", sectionId);
        return;
    }

    const activitiesSection = getElement("activitiesSection");

    if (activitiesSection) {
        activitiesSection.hidden = true;
    }

    section.hidden = false;

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// PART 6: AGE 1-4 LESSON FUNCTIONS
// ==========================================

let alphabetIndex = 0;
let numberIndex = 0;
let colourIndex = 0;
let animalIndex = 0;
let fruitIndex = 0;
let rhymeIndex = 0;

// ==========================================
// COMMON DISPLAY FUNCTION
// ==========================================

function displayContent(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value;
    }
}

function displayPicture(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value;
    }
}

// ==========================================
// 1. ABC LEARNING
// ==========================================
async function openAlphabetLesson() {
    alphabetIndex = 0;

    await stopLessonTracking();

    openLessonSection("lessonSection");

    await startLessonTracking(
        "ABC Learning",
        "Alphabet Basics"
    );

    showAlphabet();
}

function showAlphabet() {
    const item = alphabetData[alphabetIndex];

    displayContent("alphabetLetter", item.letter);
    displayContent("alphabetWord", item.word);
    displayPicture("alphabetPicture", item.emoji);
    displayContent("alphabetDescription", item.description);
}

function nextAlphabet() {
    if (alphabetIndex < alphabetData.length - 1) {
        alphabetIndex++;
        showAlphabet();
    } else {
        saveLessonProgress(
            "ABC Learning",
            "Alphabet Basics",
            1
        );

        alert("Congratulations! You completed the ABC Learning lesson.");
    }
}

function previousAlphabet() {
    if (alphabetIndex > 0) {
        alphabetIndex--;
        showAlphabet();
    }
}

// ==========================================
// 2. NUMBERS
// ==========================================
async function openNumbersLesson() {
    numberIndex = 0;

    await stopLessonTracking();

    openLessonSection("numbersSection");

    await startLessonTracking(
        "Numbers",
        "Numbers Basics"
    );

    showNumber();
}

function showNumber() {
    const item = numbersData[numberIndex];

    displayContent("numberValue", item.number);
    displayContent("numberWord", item.word);
    displayPicture("numberPicture", item.emoji);
    displayContent("numberDescription", item.description);
}

function nextNumber() {
    if (numberIndex < numbersData.length - 1) {
        numberIndex++;
        showNumber();
    } else {
        saveLessonProgress(
            "Numbers",
            "Numbers Basics",
            1
        );

        alert("Congratulations! You completed the Numbers lesson.");
    }
}

function previousNumber() {
    if (numberIndex > 0) {
        numberIndex--;
        showNumber();
    }
}

// ==========================================
// 3. COLOURS AND SHAPES
// ==========================================
async function openColoursLesson() {
    colourIndex = 0;

    await stopLessonTracking();

    openLessonSection("coloursSection");

    await startLessonTracking(
        "Colours and Shapes",
        "Colours and Shapes Basics"
    );

    showColourShape();
}

function showColourShape() {
    const item = coloursShapesData[colourIndex];

    displayContent("colourShapeName", item.name);
    displayContent("colourShapeType", item.type);
    displayPicture("colourShapePicture", item.emoji);
    displayContent("colourShapeDescription", item.description);
}

function nextColour() {
    if (colourIndex < coloursShapesData.length - 1) {
        colourIndex++;
        showColourShape();
    } else {
        saveLessonProgress(
            "Colours and Shapes",
            "Colours and Shapes Basics",
            1
        );

        alert("Congratulations! You completed the Colours and Shapes lesson.");
    }
}

function previousColour() {
    if (colourIndex > 0) {
        colourIndex--;
        showColourShape();
    }
}

// ==========================================
// 4. ANIMALS
// ==========================================
async function openAnimalsLesson() {
    animalIndex = 0;

    await stopLessonTracking();

    openLessonSection("animalsSection");

    await startLessonTracking(
        "Animals",
        "Animals Basics"
    );

    showAnimal();
}

function showAnimal() {
    const item = animalsData[animalIndex];

    displayContent("animalName", item.name);
    displayContent("animalCategory", item.category);
    displayPicture("animalPicture", item.emoji);
    displayContent("animalSound", item.sound);
    displayContent("animalDescription", item.description);
}

function nextAnimal() {
    if (animalIndex < animalsData.length - 1) {
        animalIndex++;
        showAnimal();
    } else {
        saveLessonProgress(
            "Animals",
            "Animals Basics",
            1
        );

        alert("Congratulations! You completed the Animals lesson.");
    }
}
function previousAnimal() {
    if (animalIndex > 0) {
        animalIndex--;
        showAnimal();
    }
}

// ==========================================
// 5. FRUITS AND VEGETABLES
// ==========================================

async function openFruitsLesson() {
    fruitIndex = 0;

    await stopLessonTracking();

    openLessonSection("fruitsSection");

    await startLessonTracking(
        "Fruits and Vegetables",
        "Fruits and Vegetables Basics"
    );

    showFruitVegetable();
}

function showFruitVegetable() {
    const item = fruitsVegetablesData[fruitIndex];

    displayContent("fruitVegetableName", item.name);
    displayContent("fruitVegetableType", item.type);
    displayPicture("fruitVegetablePicture", item.emoji);
    displayContent("fruitVegetableDescription", item.description);
}

function nextFruit() {
    if (fruitIndex < fruitsVegetablesData.length - 1) {
        fruitIndex++;
        showFruitVegetable();
    } else {
        saveLessonProgress(
            "Fruits and Vegetables",
            "Fruits and Vegetables Basics",
            1
        );

        alert("Congratulations! You completed the Fruits and Vegetables lesson.");
    }
}

function previousFruit() {
    if (fruitIndex > 0) {
        fruitIndex--;
        showFruitVegetable();
    }
}

// ==========================================
// 6. RHYMES AND SOUNDS
// ==========================================

async function openRhymesLesson() {
    rhymeIndex = 0;

    await stopLessonTracking();

    openLessonSection("rhymesSection");

    await startLessonTracking(
        "Rhymes and Sounds",
        "Rhymes and Sounds Basics"
    );

    showRhyme();
}
function showRhyme() {
    const item = rhymesSoundsData[rhymeIndex];

    displayContent("rhymeName", item.name);
    displayContent("rhymeCategory", item.category);
    displayPicture("rhymePicture", item.emoji);
    displayContent("rhymeSound", item.sound);
    displayContent("rhymeDescription", item.description);
}

function nextRhyme() {
    if (rhymeIndex < rhymesSoundsData.length - 1) {
        rhymeIndex++;
        showRhyme();
    } else {
        saveLessonProgress(
            "Rhymes and Sounds",
            "Rhymes and Sounds Basics",
            1
        );

        alert("Congratulations! You completed the Rhymes and Sounds lesson.");
    }
}

function previousRhyme() {
    if (rhymeIndex > 0) {
        rhymeIndex--;
        showRhyme();
    }
}

// ==========================================
// BACK BUTTON FUNCTIONS
// ==========================================

function backFromNumbers() {
    backToSubjects();
}

function backFromColours() {
    backToSubjects();
}

function backFromAnimals() {
    backToSubjects();
}

function backFromFruits() {
    backToSubjects();
}

function backFromRhymes() {
    backToSubjects();
}

// ==========================================
// PART 7: AGE 5-8 LESSON FUNCTIONS
// ==========================================

// ==========================================
// 1. ENGLISH
// ==========================================

let englishIndex = 0;

async function openEnglishLesson() {
    englishIndex = 0;

    await stopLessonTracking();

    openLessonSection("englishSection");

    await startLessonTracking(
        "English",
        "English Vocabulary"
    );

    showEnglishWord();
}

function showEnglishWord() {
    const item = englishData[englishIndex];

    displayContent("englishWord", item.word);
    displayContent("englishCategory", item.category);
    displayPicture("englishPicture", item.emoji);
    displayContent("englishPronunciation", item.pronunciation);
    displayContent("englishMeaning", item.meaning);
    displayContent("englishExample", item.example);
}

function nextEnglish() {
    if (englishIndex < englishData.length - 1) {
        englishIndex++;
        showEnglishWord();
    } else {
        saveLessonProgress("English", "English Vocabulary", 1);

        alert("Congratulations! You completed the English lesson.");
    }
}

function previousEnglish() {
    if (englishIndex > 0) {
        englishIndex--;
        showEnglishWord();
    }
}

// ==========================================
// 2. MATHEMATICS
// ==========================================

let mathAnswered = false;

async function openMathematicsLesson() {
    currentMathQuestion = 0;
    mathScore = 0;

    await stopLessonTracking();

    openLessonSection("mathematicsSection");

    await startLessonTracking(
        "Mathematics",
        "Mathematics Basics"
    );

    showMathQuestion();
}
function showMathQuestion() {
    mathAnswered = false;

    const item = mathematicsData[currentMathQuestion];

    displayContent("mathTopic", item.topic);
    displayContent("mathQuestion", item.question);
    displayContent("mathFeedback", "");
    displayContent(
        "mathScore",
        "Score: " + mathScore
    );

    const optionsContainer = getElement("mathOptions");
    if (!optionsContainer) return;

    optionsContainer.innerHTML = "";

    item.options.forEach(option => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "quiz-option";
        button.textContent = option;

        button.addEventListener("click", () => {
            checkMathAnswer(option, button);
        });

        optionsContainer.appendChild(button);
    });

    const nextButton = getElement("nextMathQuestion");

    if (nextButton) {
        nextButton.disabled = true;
        nextButton.textContent =
            currentMathQuestion === mathematicsData.length - 1
                ? "See Results"
                : "Next Question";
    }
}

function checkMathAnswer(selectedAnswer, selectedButton) {
    if (mathAnswered) return;

    mathAnswered = true;

    const item = mathematicsData[currentMathQuestion];
    const feedback = getElement("mathFeedback");

    if (selectedAnswer === item.answer) {
        mathScore++;
        selectedButton.classList.add("correct");
        displayContent("mathFeedback", "Correct! " + item.explanation);
    } else {
        selectedButton.classList.add("incorrect");
        displayContent(
            "mathFeedback",
            "Correct answer: " + item.answer + ". " + item.explanation
        );
    }

    displayContent("mathScore", "Score: " + mathScore);

    const optionsContainer = getElement("mathOptions");

    if (optionsContainer) {
        optionsContainer.querySelectorAll("button").forEach(button => {
            button.disabled = true;

            if (button.textContent === item.answer) {
                button.classList.add("correct");
            }
        });
    }

    const nextButton = getElement("nextMathQuestion");

    if (nextButton) {
        nextButton.disabled = false;
    }
}

function nextMathQuestion() {
    if (!mathAnswered) return;

    if (currentMathQuestion < mathematicsData.length - 1) {
        currentMathQuestion++;
        showMathQuestion();
    } else {
        showMathResults();
    }
}
function showMathResults() {
    const optionsContainer = getElement("mathOptions");

    if (optionsContainer) {
        optionsContainer.innerHTML = "";
    }

    // Save Mathematics lesson progress
    saveLessonProgress("Mathematics", "Mathematics Basics", 1);

    displayContent("mathTopic", "Mathematics Results");
    displayContent(
        "mathQuestion",
        "You scored " + mathScore + " out of " + mathematicsData.length + "!"
    );
    displayContent(
        "mathFeedback",
        mathScore === mathematicsData.length
            ? "Excellent work! All answers are correct."
            : "Good effort! Keep practising."
    );
    displayContent("mathScore", "Final Score: " + mathScore);

    const nextButton = getElement("nextMathQuestion");

    if (nextButton) {
        nextButton.textContent = "Play Again";
        nextButton.disabled = false;
        nextButton.onclick = restartMathematics;
    }
}

function restartMathematics() {
    const nextButton = getElement("nextMathQuestion");

    if (nextButton) {
        nextButton.onclick = null;
    }

    openMathematicsLesson();
}

// ==========================================
// 3. SCIENCE
// ==========================================

let scienceIndex = 0;

async function openScienceLesson() {
    scienceIndex = 0;

    await stopLessonTracking();

    openLessonSection("scienceSection");

    await startLessonTracking(
        "Science",
        "Science Basics"
    );

    showScience();
}

function showScience() {
    const item = scienceData[scienceIndex];

    displayContent("scienceName", item.name);
    displayContent("scienceCategory", item.category);
    displayPicture("sciencePicture", item.emoji);
    displayContent("scienceDescription", item.description);
}


function nextScience() {
    if (scienceIndex < scienceData.length - 1) {
        scienceIndex++;
        showScience();
    } else {
        saveLessonProgress("Science", "Science Basics", 1);

        alert("Congratulations! You completed the Science lesson.");
    }
}


function previousScience() {
    if (scienceIndex > 0) {
        scienceIndex--;
        showScience();
    }
}

// ==========================================
// 4. GENERAL KNOWLEDGE
// ==========================================

// Your current HTML does not contain a
// General Knowledge lesson section.
// This function provides a safe message
// until we add its HTML interface.

function openGeneralKnowledgeLesson() {
    alert(
        "General Knowledge content is ready. " +
        "Its lesson interface needs to be added to learning.html."
    );
}

// ==========================================
// 5. PUZZLES
// ==========================================

let puzzleAnswered = false;

async function openPuzzlesLesson() {
    currentPuzzleQuestion = 0;
    puzzleScore = 0;

    await stopLessonTracking();

    openLessonSection("puzzlesSection");

    await startLessonTracking(
        "Puzzles",
        "Puzzles Basics"
    );

    showPuzzleQuestion();
}
function showPuzzleQuestion() {
    puzzleAnswered = false;

    const item = puzzlesData[currentPuzzleQuestion];

    displayContent("puzzleCategory", item.category);
    displayContent("puzzleQuestion", item.question);
    displayContent("puzzleFeedback", "");
    displayContent("puzzleScore", "Score: " + puzzleScore);

    const optionsContainer = getElement("puzzleOptions");

    if (!optionsContainer) return;

    optionsContainer.innerHTML = "";

    item.options.forEach(option => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "quiz-option";
        button.textContent = option;

        button.addEventListener("click", () => {
            checkPuzzleAnswer(option, button);
        });

        optionsContainer.appendChild(button);
    });

    const nextButton = getElement("nextPuzzle");

    if (nextButton) {
        nextButton.disabled = true;
        nextButton.textContent =
            currentPuzzleQuestion === puzzlesData.length - 1
                ? "See Results"
                : "Next Puzzle";
    }
}

function checkPuzzleAnswer(selectedAnswer, selectedButton) {
    if (puzzleAnswered) return;

    puzzleAnswered = true;

    const item = puzzlesData[currentPuzzleQuestion];

    if (selectedAnswer === item.answer) {
        puzzleScore++;
        selectedButton.classList.add("correct");

        displayContent(
            "puzzleFeedback",
            "Correct! " + item.explanation
        );
    } else {
        selectedButton.classList.add("incorrect");

        displayContent(
            "puzzleFeedback",
            "Correct answer: " + item.answer + ". " + item.explanation
        );
    }

    displayContent("puzzleScore", "Score: " + puzzleScore);

    const optionsContainer = getElement("puzzleOptions");

    if (optionsContainer) {
        optionsContainer.querySelectorAll("button").forEach(button => {
            button.disabled = true;

            if (button.textContent === item.answer) {
                button.classList.add("correct");
            }
        });
    }

    const nextButton = getElement("nextPuzzle");

    if (nextButton) {
        nextButton.disabled = false;
    }
}

function nextPuzzle() {
    if (!puzzleAnswered) return;

    if (currentPuzzleQuestion < puzzlesData.length - 1) {
        currentPuzzleQuestion++;
        showPuzzleQuestion();
    } else {
        showPuzzleResults();
    }
}

function showPuzzleResults() {
    const optionsContainer = getElement("puzzleOptions");

    if (optionsContainer) {
        optionsContainer.innerHTML = "";
    }

    displayContent("puzzleCategory", "Puzzle Results");
    displayContent(
        "puzzleQuestion",
        "You scored " + puzzleScore + " out of " + puzzlesData.length + "!"
    );
    displayContent(
        "puzzleFeedback",
        "Great effort! Keep solving puzzles."
    );
    displayContent("puzzleScore", "Final Score: " + puzzleScore);

    // Save completed Puzzles lesson progress
    saveLessonProgress("Puzzles", "Puzzles Basics", 1);

    const nextButton = getElement("nextPuzzle");

    if (nextButton) {
        nextButton.textContent = "Play Again";
        nextButton.disabled = false;
        nextButton.onclick = restartPuzzles;
    }
}


function restartPuzzles() {
    const nextButton = getElement("nextPuzzle");

    if (nextButton) {
        nextButton.onclick = null;
    }

    openPuzzlesLesson();
}

// ==========================================
// BACK BUTTONS
// ==========================================

function backFromEnglish() {
    backToSubjects();
}

function backFromMath() {
    backToSubjects();
}

function backFromScience() {
    backToSubjects();
}

function backFromPuzzles() {
    backToSubjects();
}

// ==========================================
// PART 8: AGE 9-12 INTERACTIVE FUNCTIONS
// ==========================================


// ==========================================
// 1. ENGLISH GRAMMAR
// ==========================================

let grammarAnswered = false;


async function openGrammarLesson() {

    currentGrammarQuestion = 0;
    grammarScore = 0;

    await stopLessonTracking();

    openLessonSection("englishGrammarSection");

    await startLessonTracking(
        "English Grammar",
        "English Grammar Basics"
    );

    showGrammarQuestion();

}


function showGrammarQuestion() {

    grammarAnswered = false;

    const item = englishGrammarData[currentGrammarQuestion];

    displayContent("grammarTopic", item.topic);

    displayContent("grammarQuestion", item.question);

    displayContent("grammarFeedback", "");

    displayContent("grammarScore", "Score: " + grammarScore);

    const optionsContainer = getElement("grammarOptions");

    if (!optionsContainer) return;

    optionsContainer.innerHTML = "";

    item.options.forEach(option => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "quiz-option";

        button.textContent = option;

        button.addEventListener("click", () => {

            checkGrammarAnswer(option, button);

        });

        optionsContainer.appendChild(button);

    });


    const nextButton = getElement("nextGrammarQuestion");

    if (nextButton) {

        nextButton.disabled = true;

        nextButton.onclick = nextGrammarQuestion;

        nextButton.textContent =
            currentGrammarQuestion === englishGrammarData.length - 1
                ? "See Results"
                : "Next Question";

    }

}


// ==========================================
// CHECK GRAMMAR ANSWER
// ==========================================

function checkGrammarAnswer(selectedAnswer, selectedButton) {

    if (grammarAnswered) return;

    grammarAnswered = true;

    const item = englishGrammarData[currentGrammarQuestion];

    if (selectedAnswer === item.answer) {

        grammarScore++;

        selectedButton.classList.add("correct");

        displayContent(
            "grammarFeedback",
            "Correct! " + item.explanation
        );

    } else {

        selectedButton.classList.add("incorrect");

        displayContent(
            "grammarFeedback",
            "Correct answer: " + item.answer + ". " + item.explanation
        );

    }


    displayContent("grammarScore", "Score: " + grammarScore);


    const optionsContainer = getElement("grammarOptions");

    if (optionsContainer) {

        optionsContainer.querySelectorAll("button").forEach(button => {

            button.disabled = true;

            if (button.textContent === item.answer) {

                button.classList.add("correct");

            }

        });

    }


    const nextButton = getElement("nextGrammarQuestion");

    if (nextButton) {

        nextButton.disabled = false;

    }

}


// ==========================================
// NEXT GRAMMAR QUESTION
// ==========================================

function nextGrammarQuestion() {

    if (!grammarAnswered) return;

    if (currentGrammarQuestion < englishGrammarData.length - 1) {

        currentGrammarQuestion++;

        showGrammarQuestion();

    } else {

        showGrammarResults();

    }

}


// ==========================================
// GRAMMAR RESULTS
// ==========================================


function showGrammarResults() {
    const optionsContainer = getElement("grammarOptions");

    if (optionsContainer) {
        optionsContainer.innerHTML = "";
    }

    displayContent("grammarTopic", "Grammar Results");

    displayContent(
        "grammarQuestion",
        "You scored " + grammarScore + " out of " + englishGrammarData.length + "!"
    );

    displayContent(
        "grammarFeedback",
        grammarScore === englishGrammarData.length
            ? "Excellent! You answered every question correctly."
            : "Good effort! Keep practising your grammar."
    );

    displayContent("grammarScore", "Final Score: " + grammarScore);

    // Save English Grammar progress for age group 9–12
    saveLessonProgress("English Grammar", "English Grammar Basics", 1);

    const nextButton = getElement("nextGrammarQuestion");

    if (nextButton) {
        nextButton.textContent = "Play Again";
        nextButton.disabled = false;
        nextButton.onclick = restartGrammar;
    }
}



// ==========================================
// RESTART GRAMMAR
// ==========================================

function restartGrammar() {

    openGrammarLesson();

}


// ==========================================
// 2. ADVANCED MATHEMATICS
// ==========================================

let advancedMathAnswered = false;


async function openAdvancedMathematicsLesson() {

    currentAdvancedMathQuestion = 0;

    advancedMathScore = 0;

    await stopLessonTracking();

    openLessonSection("advancedMathematicsSection");

    await startLessonTracking(
        "Mathematics",
        "Advanced Mathematics Basics"
    );

    showAdvancedMathQuestion();

}

// ==========================================
// SHOW ADVANCED MATH QUESTION
// ==========================================

function showAdvancedMathQuestion() {

    advancedMathAnswered = false;

    const item = advancedMathematicsData[currentAdvancedMathQuestion];

    displayContent("advancedMathTopic", item.topic);

    displayContent("advancedMathQuestion", item.question);

    displayContent("advancedMathFeedback", "");

    displayContent(
        "advancedMathScore",
        "Score: " + advancedMathScore
    );


    const optionsContainer = getElement("advancedMathOptions");

    if (!optionsContainer) return;

    optionsContainer.innerHTML = "";

    item.options.forEach(option => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "quiz-option";

        button.textContent = option;

        button.addEventListener("click", () => {

            checkAdvancedMathAnswer(option, button);

        });

        optionsContainer.appendChild(button);

    });


    const nextButton = getElement("nextAdvancedMathQuestion");

    if (nextButton) {

        nextButton.disabled = true;

        nextButton.onclick = nextAdvancedMathQuestion;

        nextButton.textContent =
            currentAdvancedMathQuestion === advancedMathematicsData.length - 1
                ? "See Results"
                : "Next Question";

    }

}


// ==========================================
// CHECK ADVANCED MATH ANSWER
// ==========================================

function checkAdvancedMathAnswer(selectedAnswer, selectedButton) {

    if (advancedMathAnswered) return;

    advancedMathAnswered = true;

    const item = advancedMathematicsData[currentAdvancedMathQuestion];

    if (selectedAnswer === item.answer) {

        advancedMathScore++;

        selectedButton.classList.add("correct");

        displayContent(
            "advancedMathFeedback",
            "Correct! " + item.explanation
        );

    } else {

        selectedButton.classList.add("incorrect");

        displayContent(
            "advancedMathFeedback",
            "Correct answer: " + item.answer + ". " + item.explanation
        );

    }


    displayContent(
        "advancedMathScore",
        "Score: " + advancedMathScore
    );


    const optionsContainer = getElement("advancedMathOptions");

    if (optionsContainer) {

        optionsContainer.querySelectorAll("button").forEach(button => {

            button.disabled = true;

            if (button.textContent === item.answer) {

                button.classList.add("correct");

            }

        });

    }


    const nextButton = getElement("nextAdvancedMathQuestion");

    if (nextButton) {

        nextButton.disabled = false;

    }

}


// ==========================================
// NEXT ADVANCED MATH QUESTION
// ==========================================

function nextAdvancedMathQuestion() {

    if (!advancedMathAnswered) return;

    if (currentAdvancedMathQuestion < advancedMathematicsData.length - 1) {

        currentAdvancedMathQuestion++;

        showAdvancedMathQuestion();

    } else {

        showAdvancedMathResults();

    }

}


// ==========================================
// ADVANCED MATH RESULTS
// ==========================================

function showAdvancedMathResults() {
    const optionsContainer = getElement("advancedMathOptions");

    if (optionsContainer) {
        optionsContainer.innerHTML = "";
    }

    displayContent(
        "advancedMathTopic",
        "Mathematics Results"
    );

    displayContent(
        "advancedMathQuestion",
        "You scored " + advancedMathScore +
        " out of " + advancedMathematicsData.length + "!"
    );

    displayContent(
        "advancedMathFeedback",
        advancedMathScore === advancedMathematicsData.length
            ? "Excellent mathematical skills!"
            : "Good effort! Keep practising."
    );

    displayContent(
        "advancedMathScore",
        "Final Score: " + advancedMathScore
    );

    // Save Mathematics progress for age group 9–12
    saveLessonProgress(
        "Mathematics",
        "Advanced Mathematics Basics",
        1
    );

    const nextButton = getElement("nextAdvancedMathQuestion");

    if (nextButton) {
        nextButton.textContent = "Play Again";
        nextButton.disabled = false;
        nextButton.onclick = restartAdvancedMathematics;
    }
}


// ==========================================
// RESTART ADVANCED MATHEMATICS
// ==========================================

function restartAdvancedMathematics() {

    openAdvancedMathematicsLesson();

}


// ==========================================
// BACK BUTTONS
// ==========================================

function backFromGrammar() {

    backToSubjects();

}


function backFromAdvancedMath() {

    backToSubjects();

}


// ==========================================
// PART 9: BUTTON CONNECTIONS AND EVENT HANDLING
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // Connect normal buttons
    function connectButton(id, callback) {
        const button = getElement(id);

        if (button) {
            button.addEventListener("click", callback);
        } else {
            console.warn("Button not found:", id);
        }
    }

    // ==========================================
    // AGE 1-4 BUTTONS
    // ==========================================

    connectButton("previousLetter", previousAlphabet);
    connectButton("nextLetter", nextAlphabet);

    connectButton("previousNumber", previousNumber);
    connectButton("nextNumber", nextNumber);

    connectButton("previousColourShape", previousColour);
    connectButton("nextColourShape", nextColour);

    connectButton("previousAnimal", previousAnimal);
    connectButton("nextAnimal", nextAnimal);

    connectButton("previousFruitVegetable", previousFruit);
    connectButton("nextFruitVegetable", nextFruit);

    connectButton("previousRhyme", previousRhyme);
    connectButton("nextRhyme", nextRhyme);


    // ==========================================
    // AGE 5-8 BUTTONS
    // ==========================================

    connectButton("previousEnglish", previousEnglish);
    connectButton("nextEnglish", nextEnglish);

    connectButton("previousScience", previousScience);
    connectButton("nextScience", nextScience);


    // ==========================================
    // AGE 9-12 BUTTONS
    // ==========================================

    // Quiz buttons use onclick so result screens
    // can replace their actions with restart functions.

    const mathNext = getElement("nextMathQuestion");
    if (mathNext) mathNext.onclick = nextMathQuestion;

    const puzzleNext = getElement("nextPuzzle");
    if (puzzleNext) puzzleNext.onclick = nextPuzzle;

    const grammarNext = getElement("nextGrammarQuestion");
    if (grammarNext) grammarNext.onclick = nextGrammarQuestion;

    const advancedMathNext = getElement("nextAdvancedMathQuestion");
    if (advancedMathNext) {
        advancedMathNext.onclick = nextAdvancedMathQuestion;
    }


    // ==========================================
    // BACK BUTTONS
    // ==========================================

    connectButton("backFromNumbers", backFromNumbers);
    connectButton("backFromColours", backFromColours);
    connectButton("backFromAnimals", backFromAnimals);
    connectButton("backFromFruits", backFromFruits);
    connectButton("backFromRhymes", backFromRhymes);

    connectButton("backFromEnglish", backFromEnglish);
    connectButton("backFromMath", backFromMath);
    connectButton("backFromScience", backFromScience);
    connectButton("backFromPuzzles", backFromPuzzles);


    // ==========================================
    // INITIALIZATION
    // ==========================================

    console.log("CartoonWorld Learning Zone initialized!");

});

// ==========================================
// PART 10: REMAINING QUIZZES
// GENERAL KNOWLEDGE, SCIENCE, GEOGRAPHY,
// ADVANCED GK AND LOGICAL REASONING
// ==========================================

let activeQuiz = null;

function startQuiz(data, config, restartFunction) {
    activeQuiz = {
        data: data,
        config: config,
        restartFunction: restartFunction,
        index: 0,
        score: 0,
        answered: false
    };

    openLessonSection(config.section);
    showActiveQuizQuestion();
}

function showActiveQuizQuestion() {
    if (!activeQuiz) return;

    const quiz = activeQuiz;
    const item = quiz.data[quiz.index];
    const config = quiz.config;

    quiz.answered = false;

    displayContent(config.topic, item.topic || config.title);
    displayContent(config.question, item.question);
    displayContent(config.feedback, "");
    displayContent(config.score, "Score: " + quiz.score);

    const optionsContainer = getElement(config.options);
    const nextButton = getElement(config.next);

    if (!optionsContainer) {
        console.error("Quiz options element not found:", config.options);
        return;
    }

    optionsContainer.innerHTML = "";

    item.options.forEach(option => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "quiz-option";
        button.textContent = option;

        button.addEventListener("click", () => {
            checkActiveQuizAnswer(option, button);
        });

        optionsContainer.appendChild(button);
    });

    if (nextButton) {
        nextButton.disabled = true;
        nextButton.textContent =
            quiz.index === quiz.data.length - 1
                ? "See Results"
                : "Next Question";

        nextButton.onclick = nextActiveQuizQuestion;
    }
}

function checkActiveQuizAnswer(selectedAnswer, selectedButton) {
    if (!activeQuiz || activeQuiz.answered) return;

    const quiz = activeQuiz;
    const item = quiz.data[quiz.index];

    quiz.answered = true;

    if (selectedAnswer === item.answer) {
        quiz.score++;
        selectedButton.classList.add("correct");

        displayContent(
            quiz.config.feedback,
            "Correct! " + item.explanation
        );
    } else {
        selectedButton.classList.add("incorrect");

        displayContent(
            quiz.config.feedback,
            "Correct answer: " + item.answer + ". " + item.explanation
        );
    }

    displayContent(
        quiz.config.score,
        "Score: " + quiz.score
    );

    const optionsContainer = getElement(quiz.config.options);

    if (optionsContainer) {
        optionsContainer.querySelectorAll("button").forEach(button => {
            button.disabled = true;

            if (button.textContent === item.answer) {
                button.classList.add("correct");
            }
        });
    }

    const nextButton = getElement(quiz.config.next);

    if (nextButton) {
        nextButton.disabled = false;
    }
}

function nextActiveQuizQuestion() {
    if (!activeQuiz || !activeQuiz.answered) return;

    if (activeQuiz.index < activeQuiz.data.length - 1) {
        activeQuiz.index++;
        showActiveQuizQuestion();
    } else {
        showActiveQuizResults();
    }
}
function showActiveQuizResults() {
    if (!activeQuiz) return;

    const quiz = activeQuiz;
    const config = quiz.config;

    const optionsContainer = getElement(config.options);

    if (optionsContainer) {
        optionsContainer.innerHTML = "";
    }

    displayContent(config.topic, "Quiz Results");

    displayContent(
        config.question,
        "You scored " + quiz.score + " out of " + quiz.data.length + "!"
    );

    displayContent(
        config.feedback,
        quiz.score === quiz.data.length
            ? "Excellent! All answers are correct."
            : "Good effort! Keep practising."
    );

    displayContent(
        config.score,
        "Final Score: " + quiz.score
    );

    // Save progress only for subjects with progress settings
    if (config.progressSubject && config.progressLesson) {
        saveLessonProgress(
            config.progressSubject,
            config.progressLesson,
            1
        );
    }

    const nextButton = getElement(config.next);

    if (nextButton) {
        nextButton.textContent = "Play Again";
        nextButton.disabled = false;
        nextButton.onclick = quiz.restartFunction;
    }
}


// ==========================================
// AGE 5-8: GENERAL KNOWLEDGE
// ==========================================

function openGeneralKnowledgeLesson() {
    startQuiz(
        generalKnowledgeData,
        {
            section: "generalKnowledgeSection",
            title: "General Knowledge",
            topic: "gkTopic",
            question: "gkQuestion",
            options: "gkOptions",
            feedback: "gkFeedback",
            score: "gkScore",
            next: "nextGKQuestion"
        },
        openGeneralKnowledgeLesson
    );
}

function backFromGeneralKnowledge() {
    backToSubjects();
}

// ==========================================
// AGE 9-12: SCIENCE AND TECHNOLOGY
// ==========================================

async function openAdvancedScienceLesson() {

    await stopLessonTracking();

    startQuiz(
        advancedScienceData,
        {
            section: "advancedScienceSection",
            title: "Science and Technology",
            topic: "advancedScienceTopic",
            question: "advancedScienceQuestion",
            options: "advancedScienceOptions",
            feedback: "advancedScienceFeedback",
            score: "advancedScienceScore",
            next: "nextAdvancedScienceQuestion",

            // Progress tracking
            progressSubject: "Science and Technology",
            progressLesson: "Science and Technology Basics"
        },
        openAdvancedScienceLesson
    );

    await startLessonTracking(
        "Science and Technology",
        "Science and Technology Basics"
    );
}

function backFromAdvancedScience() {
    backToSubjects();
}

// ==========================================
// AGE 9-12: GEOGRAPHY AND HISTORY
// ==========================================
async function openGeographyHistoryLesson() {

    await stopLessonTracking();

    startQuiz(
        geographyHistoryData,
        {
            section: "geographyHistorySection",
            title: "Geography and History",
            topic: "geographyHistoryTopic",
            question: "geographyHistoryQuestion",
            options: "geographyHistoryOptions",
            feedback: "geographyHistoryFeedback",
            score: "geographyHistoryScore",
            next: "nextGeographyHistoryQuestion",

            // Progress tracking
            progressSubject: "Geography and History",
            progressLesson: "Geography and History Basics"
        },
        openGeographyHistoryLesson
    );

    await startLessonTracking(
        "Geography and History",
        "Geography and History Basics"
    );
}


function backFromGeographyHistory() {
    backToSubjects();
}

// ==========================================
// AGE 9-12: ADVANCED GENERAL KNOWLEDGE
// ==========================================

async function openAdvancedGeneralKnowledgeLesson() {

    await stopLessonTracking();

    startQuiz(
        advancedGeneralKnowledgeData,
        {
            section: "advancedGeneralKnowledgeSection",
            title: "General Knowledge",
            topic: "advancedGKTopic",
            question: "advancedGKQuestion",
            options: "advancedGKOptions",
            feedback: "advancedGKFeedback",
            score: "advancedGKScore",
            next: "nextAdvancedGKQuestion",

            // Progress tracking
            progressSubject: "General Knowledge",
            progressLesson: "General Knowledge Basics"
        },
        openAdvancedGeneralKnowledgeLesson
    );

    await startLessonTracking(
        "General Knowledge",
        "General Knowledge Basics"
    );
}

function backFromAdvancedGK() {
    backToSubjects();
}

// ==========================================
// AGE 9-12: LOGICAL REASONING
// ==========================================
async function openLogicalReasoningLesson() {

    await stopLessonTracking();

    startQuiz(
        logicalReasoningData,
        {
            section: "logicalReasoningSection",
            title: "Logical Reasoning",
            topic: "logicalReasoningTopic",
            question: "logicalReasoningQuestion",
            options: "logicalReasoningOptions",
            feedback: "logicalReasoningFeedback",
            score: "logicalReasoningScore",
            next: "nextLogicalReasoningQuestion",

            // Progress tracking
            progressSubject: "Logical Reasoning",
            progressLesson: "Logical Reasoning Basics"
        },
        openLogicalReasoningLesson
    );

    await startLessonTracking(
        "Logical Reasoning",
        "Logical Reasoning Basics"
    );
}

function backFromLogicalReasoning() {
    backToSubjects();
}

// ==========================================
// PART 10: BACK BUTTON CONNECTIONS
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
    const backButtons = [
        ["backFromGeneralKnowledge", backFromGeneralKnowledge],
        ["backFromAdvancedScience", backFromAdvancedScience],
        ["backFromGeographyHistory", backFromGeographyHistory],
        ["backFromAdvancedGK", backFromAdvancedGK],
        ["backFromLogicalReasoning", backFromLogicalReasoning]
    ];

    backButtons.forEach(([id, callback]) => {
        const button = getElement(id);

        if (button) {
            button.onclick = callback;
        }
    });

    console.log("All CartoonWorld quiz functions loaded!");
});

// ==========================================
// FIX: BACK TO SUBJECTS BUTTONS
// ==========================================

function fixBackToSubjects() {

    // Hide all lesson and quiz sections
    hideAllLessons();

    // Show the subject cards again
    const activitiesSection = document.getElementById("activitiesSection");

    if (activitiesSection) {
        activitiesSection.hidden = false;
    }
}


// Connect the three back buttons
document.addEventListener("DOMContentLoaded", function () {

    const backButtons = [
        "backToSubjects",
        "backFromGrammar",
        "backFromAdvancedMath"
    ];

    backButtons.forEach(function (buttonId) {

        const button = document.getElementById(buttonId);

        if (button) {
            button.onclick = fixBackToSubjects;
        }

    });

});
