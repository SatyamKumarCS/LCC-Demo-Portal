import type { StaticImageData } from "next/image";

export type Job = {
  id: string; // never reuse or change one: a student's application is saved under it
  company: string;
  logo?: StaticImageData; // the company's initials show when there is none
  role: string;
  field: "Software" | "AI and ML" | "Data" | "Design" | "Robotics";
  type: "Internship" | "Full-time";
  pay: string;
  city: string;
  country?: string; // only for jobs outside India, which show under International Openings
  mode: "Onsite" | "Hybrid" | "Remote";
  stack: string[];
  closes: string; // India time, such as "2027-01-10T18:00+05:30"
  about: string;
  work: string[];
  looksFor: string[];
  duration?: string;
  interview: string;
  rounds: string[];
  jd?: { name: string; url: string; added: string }; // a PDF of the job description
  applyUrl?: string; // when students apply on the company's own site
};

// Real openings go here. Keep a job after it closes, so students can still follow their application.
// While this is empty, the samples below show on your own computer only.
export const jobs: Job[] = [];

// Placeholder companies, used to try out the page. None of these jobs are real.
export const sampleJobs: Job[] = process.env.NODE_ENV !== "development" && process.env.STUDENT_DEMO !== "on" ? [] : [
  {
    id: "sample-1", company: "Contoso Pay", role: "Machine Learning Intern", field: "AI and ML", type: "Internship", pay: "₹60,000 a month", city: "Bengaluru", mode: "Onsite",
    stack: ["Python", "SQL", "LangChain", "FastAPI"], closes: "2027-01-08T18:00+05:30", duration: "3 months", interview: "Online",
    about: "Join the risk team to build and test LLM tools that help analysts review payments faster.",
    work: ["Build and evaluate RAG pipelines on support documents", "Write FastAPI services that other teams can call", "Measure answer quality and report what improved"],
    looksFor: ["Strong Python and SQL", "A project that uses LLMs or machine learning", "Comfort with Git and Docker"],
    rounds: ["Online assessment", "Technical round", "Technical round", "Hiring manager"],
  },
  {
    id: "sample-2", company: "Northwind Labs", role: "Full Stack Intern", field: "Software", type: "Internship", pay: "₹35,000 a month", city: "New Delhi", mode: "Hybrid",
    stack: ["React", "Next.js", "Node.js", "PostgreSQL"], closes: "2026-12-29T21:00+05:30", duration: "6 months", interview: "Online",
    about: "Work across the web app that shop owners use to track stock and orders.",
    work: ["Build new screens in React and Next.js", "Add and test REST APIs in Node.js", "Fix slow PostgreSQL queries"],
    looksFor: ["JavaScript or TypeScript", "At least one full project you can walk us through", "Git"],
    rounds: ["Take-home task", "Technical round", "Conversation with the founder"],
  },
  {
    id: "sample-3", company: "Fabrikam Robotics", role: "Robotics Software Intern", field: "Robotics", type: "Internship", pay: "₹40,000 a month", city: "Pune", mode: "Onsite",
    stack: ["C++", "Python", "ROS", "OpenCV"], closes: "2027-01-15T18:00+05:30", duration: "6 months", interview: "In person",
    about: "Help warehouse robots find their way around people and shelves.",
    work: ["Write ROS nodes in C++ and Python", "Test computer vision models on recorded runs", "Join test days on the warehouse floor"],
    looksFor: ["C++ or Python", "Some work with Linux and ROS", "Interest in hardware"],
    rounds: ["Technical round", "Lab visit and practical", "HR round"],
  },
  {
    id: "sample-4", company: "Adventure Works", role: "Backend Engineer", field: "Software", type: "Full-time", pay: "₹14 lakh a year", city: "Hyderabad", mode: "Hybrid",
    stack: ["Java", "Spring Boot", "MySQL", "Kafka", "AWS"], closes: "2027-01-20T18:00+05:30", interview: "Online",
    about: "Own services that handle bookings for a travel platform.",
    work: ["Design and run Java microservices", "Publish and read events with Kafka", "Keep services healthy on AWS"],
    looksFor: ["Java and Spring Boot", "Data structures and algorithms", "SQL and system design basics"],
    rounds: ["Online assessment", "Technical round", "System design round", "HR round"],
  },
  {
    id: "sample-5", company: "Tailspin Media", role: "Data Analyst Intern", field: "Data", type: "Internship", pay: "₹25,000 a month", city: "Mumbai", mode: "Remote",
    stack: ["SQL", "Excel", "Power BI", "Python"], closes: "2027-01-05T12:00+05:30", duration: "4 months", interview: "Online",
    about: "Turn viewing data into weekly reports that editors act on.",
    work: ["Build Power BI dashboards", "Write SQL for weekly reports", "Explain findings to people who don’t code"],
    looksFor: ["SQL and Excel", "Pandas or another way to clean data", "Clear writing"],
    rounds: ["SQL test", "Case discussion", "Team conversation"],
  },
  {
    id: "sample-6", company: "Wingtip Studio", role: "React Native Intern", field: "Software", type: "Internship", pay: "₹30,000 a month", city: "Bengaluru", mode: "Onsite",
    stack: ["React Native", "TypeScript", "Firebase"], closes: "2026-12-21T18:00+05:30", duration: "3 months", interview: "Online",
    about: "Ship features in a fitness app for Android and iOS.",
    work: ["Build screens in React Native", "Connect them to Firebase", "Fix bugs reported by users"],
    looksFor: ["React or React Native", "TypeScript", "An app you’ve built"],
    rounds: ["Technical round", "Pair programming", "HR round"],
  },
  {
    id: "sample-7", company: "Litware Cloud", role: "Platform Engineer Intern", field: "Software", type: "Internship", pay: "S$2,500 a month", city: "Singapore", country: "Singapore", mode: "Onsite",
    stack: ["Go", "Kubernetes", "Docker", "Linux"], closes: "2027-01-18T18:00+05:30", duration: "6 months", interview: "Online",
    about: "Help run the internal platform that teams use to release their services.",
    work: ["Write tools in Go", "Improve release pipelines", "Join on-call shadowing"],
    looksFor: ["Go or Python", "Docker and basic Kubernetes", "Computer networks and operating systems"],
    rounds: ["Online assessment", "Technical round", "Technical round", "Hiring manager"],
  },
  {
    id: "sample-8", company: "Proseware AI", role: "Applied AI Intern", field: "AI and ML", type: "Internship", pay: "€1,400 a month", city: "Berlin", country: "Germany", mode: "Remote",
    stack: ["Python", "PyTorch", "Hugging Face"], closes: "2027-01-12T18:00+05:30", duration: "4 months", interview: "Online",
    about: "Improve the models behind a writing assistant.",
    work: ["Fine-tune language models", "Build test sets and compare results", "Share what you learn each week"],
    looksFor: ["Python and PyTorch", "NLP coursework or projects", "Clear written English"],
    rounds: ["Take-home task", "Technical round", "Team conversation"],
  },
];
