const courses = [
  {
    id: "ux-foundations",
    title: "UX Design Foundations",
    category: "Design",
    level: "Beginner",
    duration: "6 weeks",
    lessons: 32,
    rating: 4.9,
    students: 1840,
    price: "$49",
    instructor: "Maya Chen",
    color: "from-fuchsia-500 to-indigo-500",
    progress: 72,
    description:
      "Learn research, wireframing, visual hierarchy, and usability testing through practical product design projects.",
    syllabus: ["User research basics", "Journey maps and flows", "Wireframes", "Design critique", "Usability testing"]
  },
  {
    id: "javascript-pro",
    title: "Modern JavaScript Pro",
    category: "Development",
    level: "Intermediate",
    duration: "8 weeks",
    lessons: 46,
    rating: 4.8,
    students: 2710,
    price: "$69",
    instructor: "Noah Williams",
    color: "from-amber-400 to-orange-500",
    progress: 48,
    description:
      "Build strong JavaScript skills with ES modules, async patterns, DOM architecture, APIs, and project workflows.",
    syllabus: ["ES6+ essentials", "DOM patterns", "Async JavaScript", "API integration", "Capstone project"]
  },
  {
    id: "data-analytics",
    title: "Data Analytics Essentials",
    category: "Data",
    level: "Beginner",
    duration: "5 weeks",
    lessons: 28,
    rating: 4.7,
    students: 1325,
    price: "$59",
    instructor: "Ava Patel",
    color: "from-cyan-500 to-blue-600",
    progress: 86,
    description:
      "Turn raw data into decisions using spreadsheets, dashboards, storytelling, and practical analytics frameworks.",
    syllabus: ["Data cleaning", "Metrics that matter", "Dashboard design", "Charts and insights", "Executive reporting"]
  },
  {
    id: "product-management",
    title: "Product Management Sprint",
    category: "Business",
    level: "Advanced",
    duration: "7 weeks",
    lessons: 36,
    rating: 4.9,
    students: 980,
    price: "$79",
    instructor: "Ethan Brooks",
    color: "from-emerald-400 to-teal-600",
    progress: 34,
    description:
      "Master product strategy, discovery, roadmaps, prioritization, and stakeholder communication with real scenarios.",
    syllabus: ["Product strategy", "Customer discovery", "Prioritization", "Roadmapping", "Launch planning"]
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing Studio",
    category: "Marketing",
    level: "Intermediate",
    duration: "4 weeks",
    lessons: 24,
    rating: 4.6,
    students: 1564,
    price: "$45",
    instructor: "Sophia Grant",
    color: "from-rose-500 to-pink-600",
    progress: 63,
    description:
      "Plan campaigns, write high-converting content, understand channels, and measure growth with mock campaign briefs.",
    syllabus: ["Campaign strategy", "Content planning", "SEO basics", "Paid channels", "Performance reporting"]
  },
  {
    id: "ai-for-work",
    title: "AI Tools for Work",
    category: "Productivity",
    level: "Beginner",
    duration: "3 weeks",
    lessons: 18,
    rating: 4.8,
    students: 3290,
    price: "$39",
    instructor: "Liam Carter",
    color: "from-violet-500 to-purple-700",
    progress: 91,
    description:
      "Use AI assistants responsibly for research, writing, automation, brainstorming, and repeatable team workflows.",
    syllabus: ["Prompt fundamentals", "Research workflows", "Writing systems", "Automation ideas", "Responsible usage"]
  }
];

const events = [
  { title: "Live UX critique", date: "Today", time: "4:00 PM", course: "UX Design Foundations" },
  { title: "JavaScript API workshop", date: "Tomorrow", time: "11:30 AM", course: "Modern JavaScript Pro" },
  { title: "Analytics dashboard review", date: "Fri", time: "2:15 PM", course: "Data Analytics Essentials" }
];

const announcements = [
  "New certificates are now available in the dashboard.",
  "Join this week's mentor office hours from the course detail page.",
  "A fresh AI productivity course module has been added."
];
