import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';
import Application from './src/models/Application.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '.env') });

export const DEMO_USER = {
  name: 'Alex Rivera',
  email: 'demo@careertrack.dev',
  password: 'DemoPass123!',
};

function daysFromNow(offsetDays) {
  const date = new Date();
  date.setHours(10, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
}

function buildHistory(stagesWithOffsets) {
  return stagesWithOffsets.map(([stage, dayOffset]) => ({
    stage,
    changedAt: daysFromNow(dayOffset),
  }));
}

function createSeedApplications(userId) {
  const entries = [
    // Offers (2)
    {
      company: 'Stripe',
      roleTitle: 'Software Engineer Intern (Backend)',
      jobType: 'Internship',
      locationType: 'Hybrid',
      compensation: '$58/hr + housing',
      source: 'Referral',
      referralContact: {
        name: 'Priya Nair',
        emailOrHandle: 'priya.nair@stripe.com',
        referred: true,
        notes: 'Met at Grace Hopper career booth; submitted internal referral.',
      },
      status: 'Offer',
      appliedDate: daysFromNow(-48),
      followUpDate: daysFromNow(2),
      jobUrl: 'https://stripe.com/jobs/university',
      notes: 'Received verbal + written offer after final systems design & debugging loop.',
      stageHistory: buildHistory([
        ['Applied', -48],
        ['OA / Assignment', -42],
        ['Interview', -30],
        ['Offer', -5],
      ]),
    },
    {
      company: 'Datadog',
      roleTitle: 'Software Engineer I - Distributed Systems',
      jobType: 'Full-Time',
      locationType: 'Hybrid',
      compensation: '$148,000/yr + equity',
      source: 'Campus',
      referralContact: {
        name: '',
        emailOrHandle: '',
        referred: false,
        notes: '',
      },
      status: 'Offer',
      appliedDate: daysFromNow(-52),
      followUpDate: daysFromNow(5),
      jobUrl: 'https://careers.datadoghq.com',
      notes: 'Need to compare offer deadline with Stripe before Friday.',
      stageHistory: buildHistory([
        ['Saved', -54],
        ['Applied', -52],
        ['OA / Assignment', -45],
        ['Interview', -28],
        ['Offer', -3],
      ]),
    },

    // Interviews (5)
    {
      company: 'Vercel',
      roleTitle: 'Frontend Infrastructure Intern',
      jobType: 'Internship',
      locationType: 'Remote',
      compensation: '$55/hr',
      source: 'Referral',
      referralContact: {
        name: 'Marcus Chen',
        emailOrHandle: '@mchen_dev',
        referred: true,
        notes: 'Open-source contributor who reviewed my Next.js PR.',
      },
      status: 'Interview',
      appliedDate: daysFromNow(-24),
      followUpDate: daysFromNow(1),
      jobUrl: 'https://vercel.com/careers',
      notes: 'Final round with staff engineer scheduled for tomorrow afternoon.',
      stageHistory: buildHistory([
        ['Applied', -24],
        ['OA / Assignment', -17],
        ['Interview', -7],
      ]),
    },
    {
      company: 'Cloudflare',
      roleTitle: 'Systems Engineer Intern (Workers)',
      jobType: 'Internship',
      locationType: 'Hybrid',
      compensation: '$52/hr',
      source: 'Company Portal',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Interview',
      appliedDate: daysFromNow(-31),
      followUpDate: daysFromNow(-2), // Overdue follow-up
      jobUrl: 'https://www.cloudflare.com/careers',
      notes: 'Completed technical screen; waiting on final panel scheduling.',
      stageHistory: buildHistory([
        ['Applied', -31],
        ['OA / Assignment', -23],
        ['Interview', -11],
      ]),
    },
    {
      company: 'Figma',
      roleTitle: 'Software Engineer - New Grad',
      jobType: 'Full-Time',
      locationType: 'On-Site',
      compensation: '$155,000/yr',
      source: 'Referral',
      referralContact: {
        name: 'Elena Rostova',
        emailOrHandle: 'elena@figma.com',
        referred: true,
        notes: 'University alumna; chatted for 20 mins before referral.',
      },
      status: 'Interview',
      appliedDate: daysFromNow(-21),
      followUpDate: daysFromNow(3),
      jobUrl: 'https://www.figma.com/careers',
      notes: 'Technical coding round passed; hiring manager chat next.',
      stageHistory: buildHistory([
        ['Applied', -21],
        ['Interview', -9],
      ]),
    },
    {
      company: 'Linear',
      roleTitle: 'Product Engineer (Full-Stack)',
      jobType: 'Full-Time',
      locationType: 'Remote',
      compensation: '$160,000/yr',
      source: 'Cold Email',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Interview',
      appliedDate: daysFromNow(-18),
      followUpDate: daysFromNow(-1), // Overdue follow-up
      jobUrl: 'https://linear.app/careers',
      notes: 'Sent work sample project; follow up on async code review feedback.',
      stageHistory: buildHistory([
        ['Applied', -18],
        ['OA / Assignment', -12],
        ['Interview', -4],
      ]),
    },
    {
      company: 'Ramp',
      roleTitle: 'Backend Software Engineering Intern',
      jobType: 'Internship',
      locationType: 'On-Site',
      compensation: '$60/hr',
      source: 'LinkedIn',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Interview',
      appliedDate: daysFromNow(-27),
      followUpDate: daysFromNow(4),
      jobUrl: 'https://ramp.com/careers',
      notes: '45-min live API design interview coming up.',
      stageHistory: buildHistory([
        ['Applied', -27],
        ['OA / Assignment', -19],
        ['Interview', -8],
      ]),
    },

    // OA / Assignment (4)
    {
      company: 'Anthropic',
      roleTitle: 'Software Engineer Intern - Developer Platform',
      jobType: 'Internship',
      locationType: 'Hybrid',
      compensation: '$65/hr',
      source: 'Referral',
      referralContact: {
        name: 'Devon Brooks',
        emailOrHandle: 'devon.b@anthropic.com',
        referred: true,
        notes: 'Former hackathon teammate referred me for platform team.',
      },
      status: 'OA / Assignment',
      appliedDate: daysFromNow(-14),
      followUpDate: daysFromNow(2),
      jobUrl: 'https://www.anthropic.com/careers',
      notes: 'Take-home distributed rate limiter exercise due in 2 days.',
      stageHistory: buildHistory([
        ['Applied', -14],
        ['OA / Assignment', -5],
      ]),
    },
    {
      company: 'Atlassian',
      roleTitle: 'Software Development Engineer Intern',
      jobType: 'Internship',
      locationType: 'Remote',
      compensation: '14 LPA',
      source: 'Campus',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'OA / Assignment',
      appliedDate: daysFromNow(-16),
      followUpDate: daysFromNow(-3), // Overdue
      jobUrl: 'https://www.atlassian.com/company/careers',
      notes: 'HackerRank 90-min assessment submitted; send polite check-in.',
      stageHistory: buildHistory([
        ['Applied', -16],
        ['OA / Assignment', -10],
      ]),
    },
    {
      company: 'Coinbase',
      roleTitle: 'Backend Engineer (New Grad)',
      jobType: 'Full-Time',
      locationType: 'Remote',
      compensation: '$145,000/yr',
      source: 'Company Portal',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'OA / Assignment',
      appliedDate: daysFromNow(-11),
      followUpDate: daysFromNow(6),
      jobUrl: 'https://www.coinbase.com/careers',
      notes: 'CodeSignal general coding framework score shared.',
      stageHistory: buildHistory([
        ['Applied', -11],
        ['OA / Assignment', -6],
      ]),
    },
    {
      company: 'GitHub',
      roleTitle: 'Full-Stack Engineering Intern',
      jobType: 'Internship',
      locationType: 'Remote',
      compensation: '$50/hr',
      source: 'LinkedIn',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'OA / Assignment',
      appliedDate: daysFromNow(-9),
      followUpDate: daysFromNow(1),
      jobUrl: 'https://github.com/about/careers',
      notes: 'Async architecture prompt sent via portal.',
      stageHistory: buildHistory([
        ['Applied', -9],
        ['OA / Assignment', -3],
      ]),
    },

    // Applied (6)
    {
      company: 'Notion',
      roleTitle: 'Software Engineer Intern - Core Product',
      jobType: 'Internship',
      locationType: 'Hybrid',
      compensation: '$54/hr',
      source: 'Referral',
      referralContact: {
        name: 'Sophia Park',
        emailOrHandle: 'spark@makenotion.com',
        referred: true,
        notes: 'Confirmed referral link submitted on Monday.',
      },
      status: 'Applied',
      appliedDate: daysFromNow(-6),
      followUpDate: daysFromNow(5),
      jobUrl: 'https://www.notion.so/careers',
      notes: 'Tailored resume for collaborative editor & CRDT projects.',
      stageHistory: buildHistory([['Applied', -6]]),
    },
    {
      company: 'Plaid',
      roleTitle: 'Software Engineer - Integrations',
      jobType: 'Full-Time',
      locationType: 'Hybrid',
      compensation: '$140,000/yr',
      source: 'Company Portal',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Applied',
      appliedDate: daysFromNow(-8),
      followUpDate: daysFromNow(-2), // Overdue
      jobUrl: 'https://plaid.com/careers',
      notes: 'Follow up with university recruiter on LinkedIn.',
      stageHistory: buildHistory([['Applied', -8]]),
    },
    {
      company: 'Scale AI',
      roleTitle: 'Full-Stack Engineer Intern',
      jobType: 'Internship',
      locationType: 'On-Site',
      compensation: '$56/hr',
      source: 'LinkedIn',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Applied',
      appliedDate: daysFromNow(-4),
      followUpDate: daysFromNow(7),
      jobUrl: 'https://scale.com/careers',
      notes: 'Applied right after posting went live.',
      stageHistory: buildHistory([['Applied', -4]]),
    },
    {
      company: 'Supabase',
      roleTitle: 'Developer Tools Contractor (React/Postgres)',
      jobType: 'Contract',
      locationType: 'Remote',
      compensation: '$65/hr',
      source: 'Cold Email',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Applied',
      appliedDate: daysFromNow(-3),
      followUpDate: daysFromNow(4),
      jobUrl: 'https://supabase.com/careers',
      notes: 'Emailed engineering lead with demo of Postgres query inspector.',
      stageHistory: buildHistory([['Applied', -3]]),
    },
    {
      company: 'Shopify',
      roleTitle: 'Backend Developer Intern',
      jobType: 'Internship',
      locationType: 'Remote',
      compensation: '$45/hr',
      source: 'Campus',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Applied',
      appliedDate: daysFromNow(-12),
      followUpDate: daysFromNow(-4), // Overdue
      jobUrl: 'https://www.shopify.com/careers',
      notes: 'Submitted Life Story + technical portfolio.',
      stageHistory: buildHistory([['Applied', -12]]),
    },
    {
      company: 'Postman',
      roleTitle: 'Software Engineer - API Runtime',
      jobType: 'Full-Time',
      locationType: 'Hybrid',
      compensation: '16 LPA',
      source: 'Other',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Applied',
      appliedDate: daysFromNow(-2),
      followUpDate: daysFromNow(6),
      jobUrl: 'https://www.postman.com/company/careers',
      notes: 'Applied via Wellfound listing.',
      stageHistory: buildHistory([['Applied', -2]]),
    },

    // Saved (2)
    {
      company: 'Airbnb',
      roleTitle: 'Software Engineer Intern - Payments',
      jobType: 'Internship',
      locationType: 'Hybrid',
      compensation: '$57/hr',
      source: 'Referral',
      referralContact: {
        name: 'Liam OConnor',
        emailOrHandle: 'liam.oc@airbnb.com',
        referred: false,
        notes: 'Waiting on Liam to send referral link before submitting.',
      },
      status: 'Saved',
      appliedDate: daysFromNow(-1),
      followUpDate: daysFromNow(2),
      jobUrl: 'https://careers.airbnb.com',
      notes: 'Do not submit on portal until referral invite email arrives.',
      stageHistory: buildHistory([['Saved', -1]]),
    },
    {
      company: 'Raycast',
      roleTitle: 'TypeScript Extension Engineer (Contract)',
      jobType: 'Contract',
      locationType: 'Remote',
      compensation: '$70/hr',
      source: 'Other',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Saved',
      appliedDate: daysFromNow(0),
      followUpDate: daysFromNow(3),
      jobUrl: 'https://www.raycast.com/jobs',
      notes: 'Polish 2 Raycast extensions on GitHub before applying.',
      stageHistory: buildHistory([['Saved', 0]]),
    },

    // Rejected (4)
    {
      company: 'Jane Street',
      roleTitle: 'Software Engineer Intern',
      jobType: 'Internship',
      locationType: 'On-Site',
      compensation: '$105/hr',
      source: 'Company Portal',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Rejected',
      appliedDate: daysFromNow(-44),
      jobUrl: 'https://www.janestreet.com/join-jane-street',
      notes: 'Rejected after phone screen; practice OCaml/functional state machines.',
      stageHistory: buildHistory([
        ['Applied', -44],
        ['Interview', -34],
        ['Rejected', -27],
      ]),
    },
    {
      company: 'Palantir',
      roleTitle: 'Forward Deployed Software Engineer',
      jobType: 'Full-Time',
      locationType: 'On-Site',
      compensation: '$150,000/yr',
      source: 'LinkedIn',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Rejected',
      appliedDate: daysFromNow(-38),
      jobUrl: 'https://www.palantir.com/careers',
      notes: 'Did not advance past Karat technical interview.',
      stageHistory: buildHistory([
        ['Applied', -38],
        ['OA / Assignment', -31],
        ['Rejected', -22],
      ]),
    },
    {
      company: 'Meta',
      roleTitle: 'Software Engineer (University Grad)',
      jobType: 'Full-Time',
      locationType: 'On-Site',
      compensation: '$165,000/yr',
      source: 'Referral',
      referralContact: {
        name: 'Hannah Kim',
        emailOrHandle: 'hkim@meta.com',
        referred: true,
        notes: 'Referred for rotational engineering track.',
      },
      status: 'Rejected',
      appliedDate: daysFromNow(-49),
      jobUrl: 'https://www.metacareers.com',
      notes: 'Headcount freeze on the specific team after OA.',
      stageHistory: buildHistory([
        ['Applied', -49],
        ['OA / Assignment', -40],
        ['Rejected', -32],
      ]),
    },
    {
      company: 'Dropbox',
      roleTitle: 'Backend Software Engineering Intern',
      jobType: 'Internship',
      locationType: 'Remote',
      compensation: '$52/hr',
      source: 'Company Portal',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Rejected',
      appliedDate: daysFromNow(-35),
      jobUrl: 'https://jobs.dropbox.com',
      notes: 'Automated rejection email 10 days after applying.',
      stageHistory: buildHistory([
        ['Applied', -35],
        ['Rejected', -25],
      ]),
    },

    // Ghosted (2)
    {
      company: 'Snowflake',
      roleTitle: 'Database Intern - Query Execution',
      jobType: 'Internship',
      locationType: 'On-Site',
      compensation: '$55/hr',
      source: 'LinkedIn',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Ghosted',
      appliedDate: daysFromNow(-50),
      jobUrl: 'https://careers.snowflake.com',
      notes: 'No response after 2 follow-ups post OA.',
      stageHistory: buildHistory([
        ['Applied', -50],
        ['OA / Assignment', -43],
        ['Ghosted', -15],
      ]),
    },
    {
      company: 'Twilio',
      roleTitle: 'Software Engineer Intern - Messaging API',
      jobType: 'Internship',
      locationType: 'Remote',
      compensation: '$46/hr',
      source: 'Company Portal',
      referralContact: { name: '', emailOrHandle: '', referred: false, notes: '' },
      status: 'Ghosted',
      appliedDate: daysFromNow(-41),
      jobUrl: 'https://www.twilio.com/en-us/company/jobs',
      notes: 'Application stuck in "Under Review" for over 5 weeks.',
      stageHistory: buildHistory([
        ['Applied', -41],
        ['Ghosted', -6],
      ]),
    },
  ];

  return entries.map((entry) => ({
    ...entry,
    userId,
  }));
}

async function seed() {
  try {
    await connectDB();

    let demoUser = await User.findOne({ email: DEMO_USER.email });
    if (!demoUser) {
      const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);
      demoUser = await User.create({
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        passwordHash,
      });
      console.log(`Created demo user: ${demoUser.email}`);
    } else {
      console.log(`Using existing demo user: ${demoUser.email}`);
    }

    const deleted = await Application.deleteMany({ userId: demoUser._id });
    console.log(`Cleared ${deleted.deletedCount} existing applications for demo user.`);

    const applications = createSeedApplications(demoUser._id);
    const inserted = await Application.insertMany(applications);
    console.log(`Seeded ${inserted.length} applications successfully.`);
    console.log(`Demo login -> Email: ${DEMO_USER.email} | Password: ${DEMO_USER.password}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
