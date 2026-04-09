const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('client/build'));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio_me';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✓ MongoDB Connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Schemas
const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  technologies: [String],
  github: String,
  demo: String,
  image: String,
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const ExperienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  position: String,
  duration: String,
  description: String,
  technologies: [String],
  order: { type: Number, default: 0 }
});

const SkillSchema = new mongoose.Schema({
  category: { type: String, required: true },
  skills: [String],
  order: { type: Number, default: 0 }
});

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ProfileSchema = new mongoose.Schema({
  name: String,
  title: String,
  bio: String,
  email: String,
  phone: String,
  location: String,
  github: String,
  linkedin: String,
  twitter: String,
  resume: String
});

// Models
const Project = mongoose.model('Project', ProjectSchema);
const Experience = mongoose.model('Experience', ExperienceSchema);
const Skill = mongoose.model('Skill', SkillSchema);
const Contact = mongoose.model('Contact', ContactSchema);
const Profile = mongoose.model('Profile', ProfileSchema);

// Routes

// Profile Routes
app.get('/api/profile', async (req, res) => {
  try {
    let profile = await Profile.findOne();
    if (!profile) {
      // Create default profile if none exists
      profile = await Profile.create({
        name: 'Riya Sanchaniya',
        title: 'Frontend Developer',
        bio: 'Passionate about building innovative solutions with modern technologies.',
        email: 'riya@gmail.com',
        location: 'Rajkot, India',
        github: 'https://github.com/Riya-192',
        linkedin: 'https://www.linkedin.com/in/sanchaniya-riya-39b071384?utm_source=share_via&utm_content=profile&utm_medium=member_android'
      });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/profile', async (req, res) => {
  try {
    const profile = await Profile.findOneAndUpdate({}, req.body, { 
      new: true, 
      upsert: true 
    });
    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Project Routes
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Experience Routes
app.get('/api/experience', async (req, res) => {
  try {
    const experiences = await Experience.find().sort({ order: 1 });
    res.json(experiences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/experience', async (req, res) => {
  try {
    const experience = await Experience.create(req.body);
    res.status(201).json(experience);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Skill Routes
app.get('/api/skills', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ order: 1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/skills', async (req, res) => {
  try {
    const skill = await Skill.create(req.body);
    res.status(201).json(skill);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Contact Routes
app.post('/api/contact', async (req, res) => {
  try {
    const contact = await Contact.create(req.body);
    res.status(201).json({ 
      message: 'Message received successfully!',
      contact 
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get('/api/contact', async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Seed Data Route (for initial setup)
app.post('/api/seed', async (req, res) => {
  try {
    // Clear existing data
    await Project.deleteMany({});
    await Experience.deleteMany({});
    await Skill.deleteMany({});
    
    // Seed Projects
    await Project.create([
      {
        title: 'E-Commerce Platform',
        description: 'Full-stack e-commerce solution with payment integration',
        technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
        github: 'https://github.com/yourusername/ecommerce',
        featured: true
      },
      {
        title: 'Task Management App',
        description: 'Collaborative task management with real-time updates',
        technologies: ['React', 'Express', 'Socket.io', 'PostgreSQL'],
        github: 'https://github.com/yourusername/taskmanager',
        featured: true
      },
      {
        title: 'Weather Dashboard',
        description: 'Real-time weather data visualization',
        technologies: ['React', 'Chart.js', 'Weather API'],
        github: 'https://github.com/yourusername/weather'
      }
    ]);

    // Seed Experience
    await Experience.create([
      {
        company: 'Tech Company',
        position: 'Senior Full Stack Developer',
        duration: '2022 - Present',
        description: 'Led development of enterprise applications using React and Node.js',
        technologies: ['React', 'TypeScript', 'Node.js', 'AWS'],
        order: 1
      },
      {
        company: 'Startup Inc',
        position: 'Full Stack Developer',
        duration: '2020 - 2022',
        description: 'Built scalable web applications from ground up',
        technologies: ['React', 'Express', 'MongoDB', 'Docker'],
        order: 2
      }
    ]);

    // Seed Skills
    await Skill.create([
      {
        category: 'Frontend',
        skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux'],
        order: 1
      },
      {
        category: 'Backend',
        skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST APIs'],
        order: 2
      },
      {
        category: 'DevOps',
        skills: ['Docker', 'AWS', 'CI/CD', 'Git', 'Linux'],
        order: 3
      }
    ]);

    res.json({ message: 'Database seeded successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
});