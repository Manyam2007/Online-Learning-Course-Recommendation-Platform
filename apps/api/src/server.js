
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const courses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    instructor: "Sarah Johnson",
    category: "Development",
    level: "Beginner",
    price: 49,
    rating: 4.9,
    students: 12500,
    duration: "24 hours",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    description: "Learn HTML, CSS, JavaScript and modern web development."
  },
  {
    id: 2,
    title: "Python Programming Masterclass",
    instructor: "David Miller",
    category: "Programming",
    level: "Beginner",
    price: 39,
    rating: 4.8,
    students: 9800,
    duration: "18 hours",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800",
    description: "Master Python programming and build real-world applications."
  },
  {
    id: 3,
    title: "Machine Learning & Artificial Intelligence",
    instructor: "Alex Morgan",
    category: "AI & ML",
    level: "Advanced",
    price: 69,
    rating: 4.9,
    students: 8700,
    duration: "32 hours",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
    description: "Explore machine learning, neural networks and AI."
  },
  {
    id: 4,
    title: "UI/UX Design Fundamentals",
    instructor: "Emily Carter",
    category: "Design",
    level: "Intermediate",
    price: 35,
    rating: 4.7,
    students: 6500,
    duration: "15 hours",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800",
    description: "Design beautiful digital experiences using modern design principles."
  },
  {
    id: 5,
    title: "Data Science with Python",
    instructor: "Michael Brown",
    category: "Data Science",
    level: "Intermediate",
    price: 59,
    rating: 4.8,
    students: 7200,
    duration: "28 hours",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
    description: "Analyze data and create powerful visualizations."
  },
  {
    id: 6,
    title: "Full Stack React & Node.js",
    instructor: "James Wilson",
    category: "Development",
    level: "Advanced",
    price: 55,
    rating: 4.9,
    students: 11000,
    duration: "30 hours",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
    description: "Build complete web applications with React and Node.js."
  }
];

const enrollments = [];

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Online Learning Platform API is running!",
    status: "success"
  });
});

// Get all courses
app.get("/courses", (req, res) => {
  const { search, category, level } = req.query;

  let result = [...courses];

  if (search) {
    result = result.filter(course =>
      course.title.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (category) {
    result = result.filter(course => course.category === category);
  }

  if (level) {
    result = result.filter(course => course.level === level);
  }

  res.json(result);
});

// Get one course
app.get("/courses/:id", (req, res) => {
  const course = courses.find(c => c.id === Number(req.params.id));

  if (!course) {
    return res.status(404).json({ message: "Course not found" });
  }

  res.json(course);
});

// Enroll in a course
app.post("/enrollments", (req, res) => {
  const { studentName, courseId } = req.body;

  if (!studentName || !courseId) {
    return res.status(400).json({
      message: "Student name and course ID are required"
    });
  }

  const course = courses.find(c => c.id === Number(courseId));

  if (!course) {
    return res.status(404).json({ message: "Course not found" });
  }

  const enrollment = {
    id: enrollments.length + 1,
    studentName,
    courseId: course.id,
    courseTitle: course.title,
    progress: 0,
    enrolledAt: new Date()
  };

  enrollments.push(enrollment);

  res.status(201).json({
    message: "Successfully enrolled!",
    enrollment
  });
});

// Get student enrollments
app.get("/enrollments/:studentName", (req, res) => {
  const result = enrollments.filter(
    e => e.studentName.toLowerCase() ===
      req.params.studentName.toLowerCase()
  );

  res.json(result);
});

// Course recommendations
app.get("/recommendations", (req, res) => {
  const category = req.query.category || "Development";

  const result = courses
    .filter(c => c.category === category)
    .slice(0, 4);

  res.json({
    message: "Recommended courses for you",
    items: result
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Learning Platform API running at http://localhost:${PORT}`);
});
