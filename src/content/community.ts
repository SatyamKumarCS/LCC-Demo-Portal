import type { Comment, Post } from "@/lib/community";

// Placeholder companies and people, used to try out the community page on your own computer.
// None of these experiences are real. The checks below keep them out of the live site's files, unless it is a demo.
export const samplePosts: Post[] = process.env.NODE_ENV !== "development" && process.env.STUDENT_DEMO !== "on" ? [] : [
  {
    id: "sample-post-1", kind: "interview", title: "Contoso Pay, Machine Learning Intern: three rounds in one week", company: "Contoso Pay", role: "Machine Learning Intern", month: "2026-12", difficulty: "Medium", result: "Selected",
    rounds: [
      { name: "Online assessment", questions: "Two array problems and one SQL query with a join\nTen multiple choice questions on probability" },
      { name: "Technical round", questions: "Walk me through one project from start to finish\nHow would you check that a RAG system gives correct answers?\nWrite a function that removes duplicate rows without Pandas" },
      { name: "Hiring manager", questions: "Tell me about a time a model you built failed\nWhat would you do in your first two weeks?" },
    ],
    body: "They cared most about how I tested my work. I kept a one-page note for each project with the problem, the numbers and what went wrong, and most questions came from there.\nPractise explaining your choices aloud.",
    author: "Sample Student", as: "placed", at: Date.parse("2026-12-26T18:30+05:30"), votes: 24,
  },
  {
    id: "sample-post-2", kind: "oa", title: "Northwind Labs online assessment: 3 questions in 90 minutes", company: "Northwind Labs", role: "Full Stack Intern", month: "2026-12", difficulty: "Medium",
    rounds: [{ name: "Online assessment", questions: "Find the longest stretch of a string with no repeated letters\nMerge overlapping time slots\nBuild a small REST API with search and paging" }],
    body: "The API question took the longest. Leave at least 45 minutes for it, and read the test cases before you start.",
    author: "Sample Student Two", as: "placed", at: Date.parse("2026-12-25T11:00+05:30"), votes: 17,
  },
  {
    id: "sample-post-3", kind: "review", title: "Six months at Tailspin Media as a data intern", company: "Tailspin Media", role: "Data Analyst Intern", month: "2026-11", rating: 4, pay: "₹25,000 a month", rounds: [],
    body: "**Good:** a mentor who reviewed my work every week, and real dashboards that editors used.\n**Could be better:** the first two weeks were slow because access took time.",
    author: "Sample Student Three", as: "placed", hidden: true, at: Date.parse("2026-12-22T09:15+05:30"), votes: 9,
  },
  {
    id: "sample-post-4", kind: "advice", title: "How to spend the last ten days before placement season", rounds: [],
    body: "Do one timed problem a day, not five.\nPractise a two-minute introduction with a friend.\nRe-read your own resume and be ready for a question on every line.",
    author: "Sample Teacher", as: "teacher", at: Date.parse("2026-12-20T16:45+05:30"), votes: 31,
  },
  {
    id: "sample-post-5", kind: "question", title: "Does Fabrikam Robotics ask ROS questions in the first round?", company: "Fabrikam Robotics", rounds: [],
    body: "I have a technical round next week. Should I revise ROS or spend the time on C++?",
    author: "Sample Student Four", as: "student", at: Date.parse("2026-12-26T21:10+05:30"), votes: 3,
  },
];
export const sampleComments: Comment[] = process.env.NODE_ENV !== "development" && process.env.STUDENT_DEMO !== "on" ? [] : [
  { id: "sample-comment-1", post: "sample-post-1", author: "Sample Student Four", text: "Was the SQL query timed separately?", at: Date.parse("2026-12-26T19:20+05:30") },
  { id: "sample-comment-2", post: "sample-post-1", author: "Sample Student", text: "No, it was part of the same 60 minutes.", at: Date.parse("2026-12-26T19:42+05:30") },
  { id: "sample-comment-3", post: "sample-post-5", author: "Sample Teacher", text: "Revise C++ first. Know what a ROS node and a topic are.", at: Date.parse("2026-12-26T22:05+05:30") },
];
