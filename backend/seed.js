const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');
const Session = require('./models/Session');
const AttendeeRegistration = require('./models/AttendeeRegistration');
const PerformerApplication = require('./models/PerformerApplication');
const Notification = require('./models/Notification');
const ChatInteraction = require('./models/ChatInteraction');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedData = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await connectDB();

    console.log('Clearing existing database collections...');
    await User.deleteMany({});
    await Event.deleteMany({});
    await Session.deleteMany({});
    await AttendeeRegistration.deleteMany({});
    await PerformerApplication.deleteMany({});
    await Notification.deleteMany({});
    await ChatInteraction.deleteMany({});

    console.log('Creating initial users...');
    const adminUser = await User.create({
      name: 'Campus Event Admin',
      email: 'admin@campus.edu',
      password: 'password123',
      course: 'Administration',
      yearOrSemester: 'Staff',
      role: 'admin'
    });

    const studentUser = await User.create({
      name: 'Rohan Sharma',
      email: 'student@campus.edu',
      password: 'password123',
      course: 'B.Tech Computer Science',
      yearOrSemester: 'Year 3 / Sem 6',
      role: 'student'
    });

    console.log('Creating sample events...');
    const now = new Date();
    const daysFromNow = (days, hoursDuration) => {
      const start = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + hoursDuration * 60 * 60 * 1000);
      return { start, end };
    };

    const d1 = {
      start: new Date(now.getTime() - 1 * 60 * 60 * 1000), // started 1 hour ago -> LIVE
      end: new Date(now.getTime() + 5 * 60 * 60 * 1000)
    };
    const techEvent = await Event.create({
      title: 'Annual Tech AI & Quantum Computing Summit 2026',
      type: 'conference',
      description: 'Join industry experts, research scholars, and campus innovators for a full day of talks on Next-Gen Artificial Intelligence, Quantum Architectures, and Autonomous Systems.',
      venue: 'Main Auditorium, Science Block A',
      startTime: d1.start,
      endTime: d1.end,
      imageUrl: '/images/tech-summit.jpg',
      sessionType: 'Keynote',
      speakerName: 'Dr. Vikram Malhotra',
      speakerBio: 'Senior AI Researcher & Visiting Professor at National Tech Institute',
      track: 'Artificial Intelligence & Robotics',
      level: 'Intermediate',
      seatCapacity: 300,
      registeredCount: 3,
      createdBy: adminUser._id
    });

    const d2 = daysFromNow(5, 8);
    const culturalEvent = await Event.create({
      title: 'Euphoria 2026 - Annual Campus Cultural Fest',
      type: 'cultural',
      description: 'The biggest cultural extravaganza of the year! Featuring live band battles, solo dance showcases, street play drama, and acoustic music performances.',
      venue: 'Open Air Amphitheatre & Sports Ground',
      startTime: d2.start,
      endTime: d2.end,
      imageUrl: '/images/cultural-fest.jpg',
      seatCapacity: 1000,
      registeredCount: 2,
      totalPerformanceWindowMinutes: 240,
      createdBy: adminUser._id
    });

    const d3 = daysFromNow(8, 5);
    const musicFest = await Event.create({
      title: 'Rhythm & Beats 2026 - Inter-College Music & DJ Festival',
      type: 'cultural',
      description: 'An electrifying evening of indie rock bands, rap cyphers, classical fusion sets, and a headline EDM DJ finale under the stars.',
      venue: 'Central Lawn & Main Concert Arena',
      startTime: d3.start,
      endTime: d3.end,
      imageUrl: '/images/music-fest.jpg',
      seatCapacity: 1200,
      registeredCount: 1,
      totalPerformanceWindowMinutes: 210,
      createdBy: adminUser._id
    });

    const d4 = daysFromNow(11, 7);
    const danceCarnival = await Event.create({
      title: 'Rangotsav 2026 - Spring Dance & Theatre Carnival',
      type: 'cultural',
      description: 'Celebrate vibrant campus culture with classical & western choreography face-offs, nukkad natak theatre, poetry slams, and festive food stalls.',
      venue: 'Tagore Cultural Complex & Courtyard',
      startTime: d4.start,
      endTime: d4.end,
      imageUrl: '/images/dance-carnival.jpg',
      seatCapacity: 800,
      totalPerformanceWindowMinutes: 240,
      createdBy: adminUser._id
    });

    const d5 = daysFromNow(14, 36);
    const hackathonEvent = await Event.create({
      title: 'HackSphere 2026 - 36-Hour National Campus Hackathon',
      type: 'conference',
      description: 'Build production-ready AI, Web3, and Campus Sustainability solutions in teams of 2-4 with overnight mentorship, hardware kits, and exciting prize pools.',
      venue: 'Innovation Center & Block C Labs',
      startTime: d5.start,
      endTime: d5.end,
      imageUrl: '/images/hackathon.jpg',
      sessionType: 'Workshop',
      speakerName: 'Riya Deshmukh',
      speakerBio: 'Principal Developer Advocate & Hackathon Lead Mentor',
      track: 'Full-Stack & Applied AI',
      level: 'All Levels',
      seatCapacity: 400,
      createdBy: adminUser._id
    });

    const d6 = daysFromNow(18, 6);
    const artsFashionFest = await Event.create({
      title: 'Kalakriti 2026 - Arts, Runway & Folk Fusion Fest',
      type: 'cultural',
      description: 'A flagship creative showcase uniting student fashion designers, live acoustic ensembles, mural artists, and regional folk performers.',
      venue: 'Convocation Hall & Exhibition Gallery',
      startTime: d6.start,
      endTime: d6.end,
      imageUrl: '/images/arts-fashion-fest.jpg',
      seatCapacity: 650,
      totalPerformanceWindowMinutes: 180,
      createdBy: adminUser._id
    });

    const d7 = daysFromNow(22, 6);
    const startupConclave = await Event.create({
      title: 'FinTech & Startup Founders Conclave 2026',
      type: 'conference',
      description: 'Meet alumni founders, angel investors, and product leaders for fireside chats, live student pitch competitions, and career networking.',
      venue: 'Management Seminar Hall 1',
      startTime: d7.start,
      endTime: d7.end,
      imageUrl: '/images/startup-conclave.jpg',
      sessionType: 'Panel',
      speakerName: 'Arjun Kapoor',
      speakerBio: 'Co-Founder at PayPulse & Campus Entrepreneurship Chair',
      track: 'Entrepreneurship & FinTech',
      level: 'Beginner',
      seatCapacity: 250,
      createdBy: adminUser._id
    });

    console.log('Creating sessions for events...');
    await Session.create([
      {
        event: techEvent._id,
        title: 'Keynote: Scalable Generative AI Systems',
        speakerName: 'Dr. Vikram Malhotra',
        speakerDesignation: 'Senior AI Researcher',
        sessionType: 'Keynote',
        startTime: '10:00 AM',
        endTime: '11:30 AM',
        location: 'Hall A1',
        speakerBio: 'Opening keynote speech on transformer architectures and high-throughput model serving.',
        description: 'Opening keynote speech on transformer architectures and high-throughput model serving.'
      },
      {
        event: techEvent._id,
        title: 'Workshop: Quantum Circuit Simulation in Python',
        speakerName: 'Prof. Ananya Roy',
        speakerDesignation: 'Lead Quantum Physicist',
        sessionType: 'Workshop',
        startTime: '11:45 AM',
        endTime: '01:15 PM',
        location: 'Lab 4, Computer Center',
        speakerBio: 'Hands-on practical session coding quantum gates and state vectors.',
        description: 'Hands-on practical session coding quantum gates and state vectors.'
      },
      {
        event: culturalEvent._id,
        title: 'Battle of the Bands - Rock & Fusion',
        speakerName: 'Campus Rock Society',
        speakerDesignation: 'Headline Music Act',
        sessionType: 'Cultural Performance',
        startTime: '05:00 PM',
        endTime: '08:00 PM',
        location: 'Amphitheatre Stage',
        speakerBio: 'Inter-college band competition with 8 top performing music groups.',
        description: 'Inter-college band competition with 8 top performing music groups.'
      },
      {
        event: musicFest._id,
        title: 'Indie Acoustic & Beatbox Showcase',
        speakerName: 'Swarangan Music Club',
        speakerDesignation: 'Opening Collective',
        sessionType: 'Cultural Performance',
        startTime: '05:30 PM',
        endTime: '07:15 PM',
        location: 'Central Lawn Stage',
        description: 'Live acoustic originals, vocal harmonies, and freestyle beatboxing.'
      },
      {
        event: musicFest._id,
        title: 'Headliner DJ Neon Night',
        speakerName: 'DJ Kairo',
        speakerDesignation: 'Guest Electronic Artist',
        sessionType: 'Cultural Performance',
        startTime: '08:00 PM',
        endTime: '10:00 PM',
        location: 'Main Concert Arena',
        description: 'High-energy electronic, Bollywood remix, and laser light finale.'
      },
      {
        event: danceCarnival._id,
        title: 'Nritya Sangam - Group Choreography Finale',
        speakerName: 'StepUp Dance Crew',
        speakerDesignation: 'Dance Society',
        sessionType: 'Cultural Performance',
        startTime: '04:00 PM',
        endTime: '06:30 PM',
        location: 'Tagore Main Stage',
        description: 'Contemporary, hip-hop, and classical group choreography teams competing for the trophy.'
      },
      {
        event: hackathonEvent._id,
        title: 'Hackathon Kickoff & Problem Statement Reveal',
        speakerName: 'Riya Deshmukh',
        speakerDesignation: 'Lead Mentor',
        sessionType: 'Workshop',
        startTime: '09:00 AM',
        endTime: '10:30 AM',
        location: 'Innovation Hall',
        description: 'Team check-in, sponsor API walkthrough, and judging rubric briefing.'
      },
      {
        event: artsFashionFest._id,
        title: 'Vastra Runway - Sustainable Campus Fashion Walk',
        speakerName: 'Design & Arts Guild',
        speakerDesignation: 'Student Couture Collective',
        sessionType: 'Cultural Performance',
        startTime: '06:00 PM',
        endTime: '08:00 PM',
        location: 'Convocation Hall Runway',
        description: 'Theme-based eco-conscious fashion walk accompanied by live fusion percussion.'
      },
      {
        event: startupConclave._id,
        title: 'Founder Fireside & Student Pitch Arena',
        speakerName: 'Arjun Kapoor',
        speakerDesignation: 'Co-Founder, PayPulse',
        sessionType: 'Panel',
        startTime: '02:00 PM',
        endTime: '04:30 PM',
        location: 'Seminar Hall 1',
        description: 'Top 6 student startups pitch live to seed investors for campus incubation grants.'
      }
    ]);

    console.log('Creating sample registrations and Performer Applications...');
    await AttendeeRegistration.create([
      {
        event: techEvent._id,
        name: studentUser.name,
        email: studentUser.email,
        course: studentUser.course
      },
      {
        event: techEvent._id,
        name: 'Ananya Verma',
        email: 'ananya@campus.edu',
        course: 'B.Tech AI & DS'
      },
      {
        event: techEvent._id,
        name: 'Kabir Mehta',
        email: 'kabir@campus.edu',
        course: 'MCA'
      },
      {
        event: culturalEvent._id,
        name: 'Priya Nair',
        email: 'priya@campus.edu',
        course: 'BBA'
      },
      {
        event: culturalEvent._id,
        name: 'Siddharth Rao',
        email: 'siddharth@campus.edu',
        course: 'B.Tech ECE'
      },
      {
        event: musicFest._id,
        name: studentUser.name,
        email: studentUser.email,
        course: studentUser.course
      }
    ]);

    await PerformerApplication.create([
      {
        event: culturalEvent._id,
        applicant: studentUser._id,
        applicantName: studentUser.name,
        applicantEmail: studentUser.email,
        course: studentUser.course,
        performanceTitle: 'Acoustic Guitar & Vocals Medley',
        performanceCategory: 'Music Solo',
        performanceType: 'Music Solo',
        isGroup: false,
        durationMinutes: 15,
        technicalRequirements: 'Acoustic guitar pickup input and wireless microphone',
        status: 'approved',
        assignedSlotNumber: 1,
        assignedSlotTime: '05:00 PM - 05:15 PM'
      },
      {
        event: musicFest._id,
        applicant: studentUser._id,
        applicantName: studentUser.name,
        applicantEmail: studentUser.email,
        course: studentUser.course,
        performanceTitle: 'Campus Fusion Collective',
        performanceCategory: 'Music Group/Band',
        performanceType: 'Music Group/Band',
        isGroup: true,
        groupMembers: [
          { name: 'Rohan Sharma', course: 'B.Tech CS', year: 'Sem 6' },
          { name: 'Meera Kapoor', course: 'B.Tech IT', year: 'Sem 4' },
          { name: 'Devansh Joshi', course: 'BBA', year: 'Sem 2' }
        ],
        durationMinutes: 25,
        technicalRequirements: 'Drum kit, 2 electric guitar amps, 3 vocal mics',
        status: 'pending'
      },
      {
        event: danceCarnival._id,
        applicant: studentUser._id,
        applicantName: studentUser.name,
        applicantEmail: studentUser.email,
        course: studentUser.course,
        performanceTitle: 'Freestyle Street Showcase',
        performanceCategory: 'Dance Solo',
        performanceType: 'Dance Solo',
        isGroup: false,
        durationMinutes: 12,
        technicalRequirements: 'Backing track via stage audio jack',
        status: 'rejected',
        rejectionReason: 'Solo dance quota for this slot window is full; please apply for Euphoria 2026.'
      }
    ]);

    await Notification.create({
      recipient: studentUser._id,
      title: 'Welcome to Campus Event Portal!',
      message: 'You are successfully registered. Browse events, register for seats, or apply for cultural performances.',
      type: 'general'
    });

    console.log('\n✅ Database successfully seeded!');
    console.log('----------------------------------------------------');
    console.log('Admin Account:   admin@campus.edu  / password123');
    console.log('Student Account: student@campus.edu / password123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Seed Database Error:', error);
    process.exit(1);
  }
};

seedData();
