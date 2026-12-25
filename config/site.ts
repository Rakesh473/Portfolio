import type { Site } from "@/types/site";

// Personal details shared by the portfolio and both résumé tracks.
const dsaCount = "300+";
const cgpa = "9.04";
const university = "Aditya University";
const github = "https://github.com/Rakesh473";

export const site: Site = {
  labels: { projectsButton: "View projects", contactButton: "Contact", interestsHeading: "Areas of interest",
    repositoriesLink: "Browse repositories", footerLink: "Back to top", submitButton: "Submit" },
  headings: {
    about: "Engineering profile", education: "Education", skills: "Tech Stack",
    projects: "Featured projects", experience: "Internships", achievements: "Achievements",
    certifications: "Certifications", contact: "Contact",
  },
  name: "Jujjarapu Rakesh",
  initials: "JR",
  headline: "ECE Student at " + university,
  availability: "Open to internships & entry-level roles",
  intro: "B.Tech candidate, Class of 2028. Internship experience spans VLSI design, embedded systems and data analysis with Python.",
  bio: [
    "Electronics and Communication Engineering (ECE) undergraduate at Aditya University in Surampalem, Andhra Pradesh. Technical experience includes RTL design in Verilog, FPGA design with Xilinx Vivado and firmware development for ESP32 microcontrollers.",
    "Project work ranges from a C program that simplifies Boolean expressions to a LoRa tracking system that transmits GPS coordinates over 1–5 km without cellular coverage.",
  ],
  targets: ["Software development", "VLSI & chip design", "RTL & front-end design", "Semiconductor engineering", "Embedded firmware"],
  resumes: [
    { label: "ECE & VLSI", href: "/resume.pdf" },
    { label: "Software", href: "/resume-software.pdf" },
  ],
  email: "jujjarapurakesh@gmail.com",
  phone: "+91 83098 73938",
  location: "Murari, Andhra Pradesh, India",
  socials: {
    github, handle: "Rakesh473", linkedinName: "Rakesh Jujjarapu",
    linkedin: "https://www.linkedin.com/in/jujjarapu-rakesh-329937334/",
  },
  highlights: [
    { value: cgpa, label: "B.Tech CGPA" },
    { value: "100+", label: "HDLBits problems" },
    { value: dsaCount, label: "DSA problems" },
    { value: "6", label: "Certifications" },
  ],
  education: [
    { period: "2024 – 2028", school: university, course: "B.Tech in Electronics & Communication Engineering", result: cgpa + " / 10 CGPA" },
    { period: "2022 – 2024", school: "Pragati Vidyalaya Junior College", course: "MPC · Mathematics, Physics & Chemistry", result: "97.9%" },
  ],
  skills: [
    {
      "category": "Programming",
      "items": [
        "Java | Intermediate",
        "C | Advanced",
        "C++ | Intermediate",
        "Python | Intermediate",
        "SQL | Intermediate",
        "Verilog HDL | Advanced"
      ]
    },
    {
      "category": "Design tools",
      "items": [
        "Xilinx Vivado | Intermediate",
        "EDA Playground | Intermediate",
        "Arduino IDE | Advanced",
        "Proteus | Intermediate"
      ]
    },
    {
      "category": "Soft skills",
      "items": [
        "Problem solving | Advanced",
        "Team collaboration | Intermediate",
        "Effective communication | Intermediate"
      ]
    }
  ],
  projects: [
    {
      title: "LoRa GPS tracking system",
      description: "Transmits GPS coordinates over 1–5 km and displays live positions on a map in areas without cellular service.",
      details: "An Arduino Uno reads coordinates from a NEO-6M receiver, displays them on an OLED and sends them through an SX1278 LoRa module over SPI. A Flask dashboard maps positions with Leaflet.js. Offline routing uses OSMnx and Dijkstra’s algorithm.",
      tags: ["Arduino Uno", "LoRa SX1278", "GPS", "Arduino IDE", "C / C++", "SPI", "OLED", "IoT", "Python Flask", "Leaflet.js", "OSMnx"],
      image: "/images/projects/lora.svg",
    },
    {
      title: "K-map Boolean minimizer",
      description: "Simplifies Boolean expressions for two, three or four variables using a command-line Karnaugh map solver written in C.",
      details: "The solver groups adjacent cells to identify prime implicants and generates a simplified sum-of-products expression for use in combinational logic design.",
      tags: ["C", "Boolean algebra", "Digital logic", "Combinational circuits"],
      image: "/images/projects/kmap.svg",
      github: github + "/KMap_Solver",
    },
    {
      title: "Facial expression detection",
      description: "Classifies facial expressions from a live camera feed and sends the results to an Arduino for real-time visual feedback.",
      details: "Python and OpenCV handle image processing on the host computer. The host transmits the classification over I²C, leaving the Arduino responsible for the visual output.",
      tags: ["Arduino", "OpenCV", "Python", "I²C", "Computer vision", "Hardware–software co-design"],
      image: "/images/projects/vision.svg",
    },
  ],
  experience: [
    {
      role: "Summer Research Intern", company: "IIT Guwahati · Technology Innovation Hub", period: "Jun – Jul 2026",
      tasks: [
        "Cleaned and analyzed datasets in Jupyter Notebook using Python, NumPy and pandas.",
        "Created visualizations with Matplotlib and Seaborn to communicate findings.",
        "Completed scikit-learn exercises in regression, classification, clustering and model evaluation.",
      ],
    },
    {
      role: "VLSI Intern", company: "Technical Hub Pvt. Ltd.", period: "May – Jun 2026",
      tasks: [
        "Completed digital design assignments using Verilog HDL, with a focus on CMOS and FPGA design.",
        "Examined how functional verification compares circuit outputs with expected behavior.",
      ],
    },
    {
      role: "IoT & Embedded Systems Intern", company: "Eduexpose", period: "May – Jun 2026",
      tasks: [
        "Contributed to embedded hardware design from prototyping through deployment.",
        "Integrated sensors and actuators with microcontrollers using I²C, SPI and UART.",
        "Tested signal conditioning and debugged hardware and firmware integration in real-time IoT systems.",
      ],
    },
  ],
  achievements: [
    { value: "100+", label: "Digital design problems solved on HDLBits" },
    { value: dsaCount, label: "Algorithm and data structure problems solved on LeetCode and GeeksforGeeks" },
    { value: "1★", label: "CodeChef rating of 1132" },
    { value: "3★", label: "HackerRank · C, Python and problem solving" },
  ],
  certifications: [
    { title: "Semiconductor 101", issuer: "Cadence Design Systems" },
    { title: "Digital IC Design Fundamentals", issuer: "Cadence Design Systems" },
    { title: "Verilog Language & Application", issuer: "Cadence Design Systems" },
    { title: "C Programming Essentials", issuer: "Cisco Networking Academy" },
    { title: "Microsoft Office Specialist · Excel Associate (Office 2019)", issuer: "Microsoft" },
    { title: "Power BI Specialist", issuer: "Microsoft" },
  ],
  contact: "Available for internships and entry-level roles in software development, VLSI, RTL design and embedded firmware. For hiring inquiries, please share the role and team details.",
};
