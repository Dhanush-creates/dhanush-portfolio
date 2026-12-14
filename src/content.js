export const initial = {
  profile: {
    hackathons: "15+",
    cgpa: "8.32",
    publishedApplications: "01",
    name: "Dhanush S",
    title: "Aspiring AI/ML Engineer & Software Developer",
    intro:
      "I’m a third-year Computer Science student specializing in IoT at Sri Sairam Engineering College. I build software and explore how AI can run locally on everyday devices.",
    availability: "Open to internships & placements",
    location: "Chennai, India",
    photo: "./dhanush-Photo.jpeg",
    illustration: "./studio.webp",
    email: "dhanush.cseiot@gmail.com",
    about:
      "I’m interested in what happens when AI has to work without a reliable connection. That question led me to AURA, a local assistant for Windows. I’m looking for software and AI/ML internships, placement opportunities and research collaborations. I’m open to remote work during the semester, summer and winter internships, and longer placements.",
  },
  links: [
    ["GitHub", "https://github.com/Dhanush-creates"],
    ["LinkedIn", "https://www.linkedin.com/in/dhanush-s-a9a565351/"],
    ["X", "https://x.com/dhanush_s_s"],
    ["LeetCode", "https://leetcode.com/u/dhanush_cseiot/"],
    [
      "SkillRack",
      "http://www.skillrack.com/profile/495511/4bf0c7e02ad8905e50b3766963e006983d8bccd0",
    ],
  ].map(([name, url]) => ({ name, url })),
  projects: [
    {
      title: "AURA",
      status: "Working prototype",
      summary:
        "A Windows assistant that answers questions and summarizes documents using a local language model.",
      tags: "Python, FastAPI, Ollama",
      role: "Primary developer · Academic team project",
      body: "Agentic Unified Responsive Assistant started in my third semester in 2025. I wanted to work with documents without sending their contents to a cloud AI service.\n\nI built the prototype independently with AI assistance as part of a college team project. It supports a terminal and a local web chat interface, natural language commands, offline inference and document summaries.\n\nNext I want to explore file search, permission controls, live system monitoring and support for other operating systems.",
      art: "aura",
    },
    {
      title: "HarvQ",
      status: "Working prototype",
      summary:
        "A scheduling and queue system that helps farmers plan visits to procurement centres.",
      tags: "SIH 2026, Scheduling, AI/ML",
      role: "Team member · Frontend, system design and AI integration",
      body: "For Smart India Hackathon problem SIH26032, we explored how to match farmer arrivals to each centre’s capacity. Our college nominated us for national submission.\n\nOur prototype connects booking and digital tokens with queue tracking. Farmers, centre staff and administrators each have their own views. We also explored demand prediction, slot allocation, alerts and multilingual access.\n\nI worked on the concept, research, interface, architecture, AI integration and presentation.",
      art: "queue",
    },
    {
      title: "Smart Roof Rainwater Harvesting",
      status: "Functional web app",
      summary:
        "A rooftop planning tool that estimates rainwater collection and recommends storage and piping.",
      tags: "SIH 2025, Water conservation",
      role: "Team member · Research, concept and documentation",
      body: "Our team used rooftop area and local rainfall data to estimate how much water a building could collect. We developed the idea into a web app and received a college nomination for national submission.\n\nI researched the problem, helped shape the concept and prepared the documentation and presentation. Our proposal considered tank size, recharge options, pipeline design and installation costs.",
      art: "rain",
    },
  ].map((p) => ({ ...p, repo: "", demo: "", image: "" })),
  experience: [
    {
      title: "Hyundai Motor India Limited",
      role: "Industrial Intern · Assembly Department 4",
      date: "15–29 June 2026",
      summary:
        "Observed how automation, quality checks and production monitoring fit together on a vehicle assembly line.",
      body: "During this 15-day observational internship I followed assembly workflows, industrial robotics and sensor use. I learned how production teams monitor operations, handle inventory and apply quality and safety procedures.",
    },
    {
      title: "Sri Sairam Techno Incubation Foundation",
      role: "Research Intern · Machine Learning",
      date: "23 June – 9 July 2025",
      summary:
        "Explored email spam detection through a Python prototype using Pandas, NumPy and Scikit-learn.",
      body: "During this 17-day internship, I independently built a partial spam detection prototype with AI assistance. I explored text preprocessing and ran preliminary terminal tests. I did not complete a formal accuracy evaluation.",
    },
  ],
  research: [
    {
      title: "SafeKII",
      status: "Patent application published",
      date: "9 January 2026",
      summary:
        "A portable women’s safety device with emergency alerts and GPS location sharing.",
      body: "I helped refine the concept, worked on software and IoT integration, researched prior work, and contributed to prototyping, testing, team coordination and patent documentation.\n\nApplicant · Sri Sai Ram Engineering College\nApplication 202541114806 A · Filed 21 November 2025\nIndian Patent Office Journal 02/2026 · Page 6337",
      url: "./SafeKII-202541114806A.pdf",
    },
    {
      title: "AURA",
      status: "Conference submission",
      date: "First author",
      summary:
        "Agentic Unified Responsive Assistant · Submitted to an IEEE conference.",
      body: "My first-author submission explores an offline-first assistant for local document workflows. The paper has been submitted for consideration.",
      url: "",
    },
    {
      title: "Rooftop Solar Advisor",
      status: "Research concept",
      date: "SDG 7",
      summary:
        "Exploring how rooftop solar advice could support cleaner energy decisions.",
      body: "An early concept focused on energy optimization, carbon impact and sustainable infrastructure.",
      url: "",
    },
  ],
  skills: Object.entries({
    Programming: "Python, Java, C, OOP, SQL",
    "AI & ML":
      "Scikit-learn, TensorFlow, NLP, Pandas, NumPy, OpenCV, Google Colab",
    "Generative AI":
      "Ollama, Hugging Face, RAG, LangChain, LangGraph, Transformers, Streamlit",
    "Web & APIs":
      "HTML, CSS, JavaScript, React, Next.js, Flask, FastAPI, Node.js, Express, REST",
    "Databases & cloud":
      "MySQL, MongoDB, Firestore, Supabase, Oracle, AWS, Google Cloud, Vercel",
    "IoT & tools":
      "ESP32, Arduino, MQTT, RFID, Blynk, Git, Docker, Linux, Postman, Figma",
  }).map(([name, list]) => ({ name, list })),
  honors: [
    {
      title: "Amazon AI for Bharat",
      status: "Top 100 teams",
      summary:
        "Our AURORA team proposed adapting content for multiple social platforms.",
    },
    {
      title: "PIPEGEN Hackathon",
      status: "Third place",
      summary: "Individual entry in a solo hackathon.",
    },
    {
      title: "IEEE-HKN",
      status: "Honor society inductee",
      summary:
        "I maintain the chapter website, update events and member profiles, improve the interface and fix bugs.",
    },
  ],
  education: [
    {
      name: "Sri Sairam Engineering College",
      degree: "B.E. Computer Science and Engineering (Internet of Things)",
      date: "2024–2028",
      result: "8.32 / 10 CGPA · Sixth semester",
    },
  ],
  memberships:
    "IEEE Student Member · IEEE Computer Society · IEEE Robotics and Automation Society · IEEE Computational Intelligence Society · Computer Society of India · AI/ML Club",
  certificates: [],
  resumes: [],
};
