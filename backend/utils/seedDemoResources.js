const Resource = require("../models/Resource");

const DEMO_RESOURCES = [
  { Title: "Computer Networks", Description: "Sample MCA textbook listing. A reference for network models, protocols, routing and network applications.", Category: "Books", Type: "Sell", Price: 350, Condition: "Good", Course: "MCA", Semester: "2nd" },
  { Title: "Database Management Systems", Description: "Sample MCA textbook listing covering relational databases, SQL, normalization and transactions.", Category: "Books", Type: "Sell", Price: 400, Condition: "Like New", Course: "MCA", Semester: "1st" },
  { Title: "Operating Systems", Description: "Sample MCA textbook listing covering processes, memory management, file systems and scheduling.", Category: "Books", Type: "Rent", Price: 100, Condition: "Good", Course: "MCA", Semester: "2nd" },
  { Title: "Programming in C", Description: "Sample MCA beginner programming book listing for C fundamentals, functions, arrays and pointers.", Category: "Books", Type: "Donate", Price: 0, Condition: "Used", Course: "MCA", Semester: "1st" },
  { Title: "Software Engineering", Description: "Sample MCA textbook listing covering software process models, requirements, design and testing.", Category: "Books", Type: "Sell", Price: 300, Condition: "Good", Course: "MCA", Semester: "3rd" },
  { Title: "Data Structures & Algorithms", Description: "Sample MCA textbook listing for algorithms, linked lists, stacks, queues, trees and graphs.", Category: "Books", Type: "Sell", Price: 250, Condition: "Good", Course: "MCA", Semester: "1st" },
  { Title: "Java Programming", Description: "Sample MCA textbook listing covering object-oriented programming, classes, collections and exceptions.", Category: "Books", Type: "Sell", Price: 350, Condition: "Like New", Course: "MCA", Semester: "2nd" },
  { Title: "Artificial Intelligence", Description: "Sample MCA textbook listing introducing search, knowledge representation, reasoning and machine learning concepts.", Category: "Books", Type: "Rent", Price: 150, Condition: "Good", Course: "MCA", Semester: "4th" }
];

async function seedDemoResources() {
  for (const item of DEMO_RESOURCES) {
    await Resource.updateOne(
      { DemoListing: true, Title: item.Title },
      { $setOnInsert: { ...item, DemoListing: true, Owner: null, Status: "approved" } },
      { upsert: true }
    );
  }
  console.log("MCA demo resources checked/seeded.");
}

module.exports = seedDemoResources;
