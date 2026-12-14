import { addDaysISO, calculateGrade, todayISO } from '../utils/formatters';
import { createInitialHotelSandbox } from './hotelSeed';

// Deterministic PRNG for repeatable, rich demonstration data
function createRng(seed = 2025042) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Vivaan', 'Diya', 'Aditya', 'Isha', 'Rohan', 'Meera', 'Kabir', 'Sanya',
  'Arjun', 'Kavya', 'Reyansh', 'Nisha', 'Siddharth', 'Priya', 'Karan', 'Riya', 'Dev', 'Tanvi',
  'Nikhil', 'Pooja', 'Harsh', 'Shreya', 'Pranav', 'Aishwarya', 'Varun', 'Sneha', 'Yash', 'Nandini',
  'Manav', 'Aditi', 'Kunal', 'kriti', 'Raghav', 'Sakshi', 'Tushar', 'Bhavna', 'Gaurav', 'pallavi',
  'Omkar', 'Vaishali', 'Mayank', 'Simran', 'Saurabh', 'Swati', 'Akash', 'Jhanvi', 'Chirag', 'Lavanya',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Deshmukh', 'Kulkarni', 'Patel', 'Nair', 'Iyer', 'Menon', 'Kapoor', 'Malhotra',
  'Mehta', 'Singhania', 'Chatterjee', 'Banerjee', 'Joshi', 'Rao', 'Gupta', 'Agarwal', 'Bhatia', 'Chopra',
  'Fernandes', 'D\'Souza', 'Rodrigues', 'Khan', 'Qureshi', 'Gill', 'Sandhu', 'Choudhary', 'Mishra', 'Tiwari',
];

const CITIES = [
  'Mumbai', 'Pune', 'New Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad',
  'Jaipur', 'Goa', 'Chandigarh', 'Kochi', 'Lucknow', 'Nagpur', 'Indore', 'Surat',
];

const COURSE_CATALOG = [
  { id: 'CRS-01', code: 'BHM-3Y', name: 'B.Sc. in Hospitality & Hotel Administration', duration: '3 Years (6 Sem)', annualFee: 145000, labFee: 24000, credits: 140, department: 'Hospitality Core' },
  { id: 'CRS-02', code: 'BHM-CT', name: 'Bachelor in Hotel Management & Catering Tech', duration: '4 Years (8 Sem)', annualFee: 158000, labFee: 28000, credits: 180, department: 'Hospitality Core' },
  { id: 'CRS-03', code: 'BBA-HM', name: 'BBA in Luxury Hospitality & Tourism', duration: '3 Years (6 Sem)', annualFee: 138000, labFee: 18000, credits: 132, department: 'Hospitality Management' },
  { id: 'CRS-04', code: 'PGD-FO', name: 'PG Diploma in Front Office & Revenue Ops', duration: '1 Year (2 Sem)', annualFee: 112000, labFee: 16000, credits: 48, department: 'Front Office' },
  { id: 'CRS-05', code: 'DFP-CA', name: 'Diploma in Food Production & Culinary Arts', duration: '1.5 Years (3 Sem)', annualFee: 126000, labFee: 32000, credits: 72, department: 'Food Production' },
  { id: 'CRS-06', code: 'DBC-PA', name: 'Diploma in Bakery, Patisserie & Artisan Craft', duration: '1 Year (2 Sem)', annualFee: 118000, labFee: 30000, credits: 52, department: 'Bakery & Patisserie' },
  { id: 'CRS-07', code: 'DFB-SM', name: 'Diploma in F&B Service & Sommelier Craft', duration: '1 Year (2 Sem)', annualFee: 96000, labFee: 20000, credits: 46, department: 'F&B Service' },
  { id: 'CRS-08', code: 'DAO-HK', name: 'Diploma in Accommodation & Housekeeping Ops', duration: '1 Year (2 Sem)', annualFee: 88000, labFee: 15000, credits: 44, department: 'Housekeeping' },
  { id: 'CRS-09', code: 'PGD-HA', name: 'PG Diploma in Hospitality Finance & Audit', duration: '1 Year (2 Sem)', annualFee: 122000, labFee: 14000, credits: 48, department: 'Hospitality Accounting' },
  { id: 'CRS-10', code: 'CFC-BC', name: 'Certificate in Barista, Mixology & Beverage Ops', duration: '6 Months', annualFee: 64000, labFee: 16000, credits: 24, department: 'F&B Service' },
  { id: 'CRS-11', code: 'CCR-CR', name: 'Certificate in Cruise & Aviation Hospitality', duration: '6 Months', annualFee: 78000, labFee: 12000, credits: 26, department: 'Hospitality Core' },
  { id: 'CRS-12', code: 'PGD-CE', name: 'PG Diploma in Culinary Entrepreneurship', duration: '1 Year (2 Sem)', annualFee: 134000, labFee: 28000, credits: 50, department: 'Food Production' },
];

const FACULTY_DATA = [
  ['Chef Prof. Meenakshi Deshmukh', 'Food Production & Culinary Arts', 'Associate Professor & Executive Chef', 'M.Sc. Culinary Arts, CHE', 14, 98000],
  ['Prof. Arvind Subramanian', 'Front Office & PMS Operations', 'Professor & Dean Academics', 'Ph.D. Hospitality Mgmt', 18, 125000],
  ['Chef Ranveer Brar-Kulkarni', 'Bakery & Patisserie', 'Master Pastry Chef Instructor', 'Diploma Le Cordon Bleu, BHM', 12, 94000],
  ['Prof. Natasha Vaz', 'F&B Service & Beverage Studies', 'Senior Lecturer & Sommelier', 'WSET Level 3, MBA Hospitality', 10, 82000],
  ['Prof. Savitri Nambiar', 'Accommodation & Housekeeping', 'Head of Housekeeping Studies', 'MHM, Certified Executive Housekeeper', 15, 92000],
  ['CA Prof. Devendra Gokhale', 'Hospitality Accounting & GST', 'Professor of Finance & USALI', 'CA, M.Com', 16, 108000],
  ['Chef Kabir Oberoi', 'Garde Manger & Continental Cuisine', 'Assistant Professor', 'B.Sc. HHA, M.Sc. Gastronomy', 9, 76000],
  ['Chef Farhan Merchant', 'Indian & Tandoor Culinary Lab', 'Senior Culinary Trainer', 'BHMCT, 12 Yrs Taj Hotels', 13, 86000],
  ['Prof. Shalini Sengupta', 'Hospitality Communication & Grooming', 'Associate Professor', 'M.A. English, Soft Skills Cert', 11, 78000],
  ['Prof. Rajeshwar Chavan', 'Hotel Revenue & Yield Mgmt', 'Assistant Professor', 'MBA Tourism & Hospitality', 8, 74000],
  ['Prof. Anjali Menon', 'Food Science, Nutrition & HACCP', 'Associate Professor', 'M.Sc. Food Tech, ISO 22000 Auditor', 12, 84000],
  ['Chef Vikramjit Sodhi', 'Oriental & Wok Culinary Arts', 'Culinary Instructor', 'BHMCT', 10, 75000],
  ['Prof. Harshvardhan Parekh', 'Hospitality Law & Ethics', 'Visiting Senior Professor', 'LL.M., MBA', 17, 88000],
  ['Prof. Deepika Pillai', 'Guest Relations & CRM Systems', 'Lecturer', 'M.Sc. HHA', 7, 68000],
  ['Prof. Siddhesh Sawant', 'Property Management Systems (PMS)', 'IT & PMS Lab Head', 'MCA, Hospitality Tech Cert', 11, 82000],
  ['Chef Celine D\'Mello', 'Artisan Breads & Chocolatiering', 'Assistant Chef Instructor', 'Diploma Patisserie', 8, 72000],
  ['Prof. Manish Tiwari', 'Banquet & Event Operations', 'Lecturer', 'BHM, MBA Events', 9, 71000],
  ['Prof. Rukmini Hegde', 'Laundry & Textile Care Tech', 'Assistant Professor', 'M.Sc. Textiles & Ops', 10, 73000],
  ['Prof. Zubin Irani', 'Bar Operations & Mixology', 'Beverage Trainer', 'B.Sc. HHA, BarSmart Cert', 9, 74000],
  ['Prof. Pallavi Bhosale', 'Facility Planning & Hotel Engg', 'Assistant Professor', 'B.E., MHM', 11, 79000],
  ['Prof. Tarun Saxena', 'Supply Chain & Purchase Mgmt', 'Lecturer', 'MBA Supply Chain', 8, 70000],
  ['Chef Gaganpreet Kaur', 'Quantity Food Production', 'Chef Instructor', 'BHMCT', 7, 69000],
  ['Prof. Nivedita Kar', 'Tourism & Cruise Operations', 'Assistant Professor', 'MTTM', 9, 72000],
  ['Prof. Pradeep Kulkarni', 'Human Resource & Labor Law', 'Associate Professor', 'MBA HR, Ph.D.', 14, 89000],
  ['Prof. Roshni Merchant', 'Digital Hospitality Marketing', 'Lecturer', 'MBA Marketing', 6, 67000],
];

const EMPLOYEE_DATA = [
  ['Dr. Vikramaditya Oberoi', 'Executive Administration', 'Institute Director & Principal', 'Day Shift', 165000],
  ['Rajeshwari Kulkarni', 'Accounts & Bursar Office', 'Chief Finance & Accounts Officer', 'Day Shift', 96000],
  ['Suresh Nadkarni', 'Registrar & Admissions', 'Academic Registrar', 'Day Shift', 74000],
  ['Sunita Deshpande', 'Placement & Industry Cell', 'Head of Corporate Placements', 'Day Shift', 82000],
  ['Mahesh Kamat', 'Library & Knowledge Center', 'Chief Librarian', 'Day Shift', 56000],
  ['Kavita Pawar', 'Hostel Administration', 'Girls Hostel Chief Warden', 'Resident Shift', 52000],
  ['Col. (Retd.) R. S. Rathore', 'Hostel Administration', 'Boys Hostel Chief Warden', 'Resident Shift', 58000],
  ['Ganesh Shinde', 'Culinary Laboratories', 'Senior Kitchen Lab Assistant', 'Morning Shift', 38000],
  ['Rameshwar Kale', 'Bakery & F&B Labs', 'Lab Storekeeper', 'Morning Shift', 36000],
  ['Prashant More', 'IT & PMS Lab', 'Systems Administrator', 'Day Shift', 54000],
  ['Neha Thakur', 'Admissions Counselling', 'Senior Admissions Counsellor', 'Day Shift', 48000],
  ['Ashok Gaikwad', 'Accounts & Bursar Office', 'Assistant Accountant', 'Day Shift', 44000],
  ['Lata Solanki', 'Campus Housekeeping', 'Facility Supervisor', 'Morning Shift', 34000],
  ['Dattatray Jadhav', 'Campus Engineering', 'Maintenance Electrician & HVAC', 'Rotational', 35000],
  ['Farida Shaikh', 'Examination Cell', 'Exam Coordinator', 'Day Shift', 46000],
];

const PARTNER_HOTELS = [
  ['The Taj Mahal Palace, Mumbai', 'Luxury Heritage', 'Mumbai', 'Shalini Rao', 'campus@tajhotels.com', 18, 540000],
  ['The Oberoi, Nariman Point', 'Ultra Luxury', 'Mumbai', 'Vikram Seth', 'careers@oberoihotels.com', 15, 580000],
  ['ITC Grand Chola', 'Luxury', 'Chennai', 'Arun Krishnan', 'talent@itchotels.in', 14, 480000],
  ['JW Marriott Sahar', 'Luxury International', 'Mumbai', 'Neha Kapoor', 'hr.sahar@marriott.com', 16, 510000],
  ['The Leela Palace Bengaluru', 'Ultra Luxury', 'Bengaluru', 'Raghavendra Nair', 'recruitment@theleela.com', 12, 520000],
  ['Hyatt Regency Delhi', 'Upper Upscale', 'New Delhi', 'Simran Kaur', 'india.careers@hyatt.com', 12, 460000],
  ['Hilton Mumbai International', 'Upscale', 'Mumbai', 'Dean Fernandes', 'talent@hilton.com', 10, 440000],
  ['Trident Bandra Kurla', 'Luxury Business', 'Mumbai', 'Meera Joshi', 'hr.bkc@tridenthotels.com', 11, 450000],
  ['Fairmont Jaipur', 'Luxury Resort', 'Jaipur', 'Kunal Rathore', 'careers@fairmont.com', 9, 430000],
  ['St. Regis Mumbai', 'Ultra Luxury', 'Mumbai', 'Rohan Malhotra', 'talent@stregis.com', 10, 560000],
  ['Novotel Goa Dona Sylvia', 'Upscale Resort', 'Goa', 'Maria Gomes', 'hr@accor-india.com', 8, 390000],
  ['Four Seasons Hotel Mumbai', 'Ultra Luxury', 'Mumbai', 'Anjali Menon', 'careers@fourseasons.com', 9, 590000],
  ['Ritz-Carlton Pune', 'Ultra Luxury', 'Pune', 'Siddharth Kulkarni', 'hr.pune@ritzcarlton.com', 10, 550000],
  ['Radisson Blu Plaza', 'Upper Upscale', 'New Delhi', 'Pooja Verma', 'careers@radisson.in', 9, 410000],
  ['Sofitel Mumbai BKC', 'Luxury', 'Mumbai', 'Jean-Luc Martin', 'hr.bkc@sofitel.com', 8, 490000],
  ['Conrad Bengaluru', 'Luxury', 'Bengaluru', 'Karthik Rao', 'talent@conradhotels.com', 9, 470000],
  ['Taj Lake Palace Udaipur', 'Palace Heritage', 'Udaipur', 'Mahaveer Singh', 'hr.udaipur@tajhotels.com', 7, 500000],
  ['The Lodhi New Delhi', 'Luxury Boutique', 'New Delhi', 'Kavita Bedi', 'careers@thelodhi.com', 6, 480000],
  ['Westin Hyderabad Mindspace', 'Upper Upscale', 'Hyderabad', 'Srinivas Reddy', 'hr@westin.com', 8, 420000],
  ['Pullman New Delhi Aerocity', 'Upscale', 'New Delhi', 'Tanvi Sharma', 'careers@pullman.com', 8, 430000],
  ['Grand Hyatt Goa', 'Luxury Resort', 'Goa', 'Nelson D\'Silva', 'hr.goa@hyatt.com', 9, 450000],
  ['Taj Lands End Bandra', 'Luxury', 'Mumbai', 'Priya Iyer', 'hr.landsend@tajhotels.com', 11, 510000],
  ['Costa Cruises Hospitality', 'Cruise Line', 'International', 'Capt. M. Rossi', 'crew@costacruises.com', 6, 720000],
  ['Air India SATS In-Flight', 'Aviation Catering', 'Mumbai', 'Sandeep Chatterjee', 'hr@aisats.in', 7, 440000],
  ['Indigo Hospitality & Fine Dining', 'Fine Dining Group', 'Mumbai', 'Chef Rahul Akerkar', 'kitchen@indigohospitality.in', 8, 420000],
];

const LAB_CATALOG = [
  { id: 'LAB-01', name: 'Basic & Quantity Training Kitchen (BTK / QTK)', code: 'KITCHEN-A', capacity: 32, inCharge: 'FAC-01', equipmentCount: 48, status: 'Operational', floor: 'Ground Wing A', utilizationPct: 86 },
  { id: 'LAB-02', name: 'Artisan Bakery & Confectionery Studio', code: 'BAKERY-01', capacity: 24, inCharge: 'FAC-03', equipmentCount: 34, status: 'Operational', floor: 'Ground Wing B', utilizationPct: 82 },
  { id: 'LAB-03', name: 'Fine-Dining Training Restaurant & Mock Bar', code: 'REST-F&B', capacity: 40, inCharge: 'FAC-04', equipmentCount: 62, status: 'Operational', floor: 'First Floor East', utilizationPct: 79 },
  { id: 'LAB-04', name: 'Model Presidential Guest Suite & Housekeeping Lab', code: 'HK-SUITE', capacity: 25, inCharge: 'FAC-05', equipmentCount: 29, status: 'Operational', floor: 'Second Floor West', utilizationPct: 74 },
  { id: 'LAB-05', name: 'Computerized PMS, POS & Front Office Simulation Lab', code: 'PMS-IT-01', capacity: 50, inCharge: 'FAC-15', equipmentCount: 52, status: 'Operational', floor: 'Second Floor North', utilizationPct: 91 },
  { id: 'LAB-06', name: 'Food Science, Sensory Evaluation & HACCP Lab', code: 'FS-HACCP', capacity: 28, inCharge: 'FAC-11', equipmentCount: 38, status: 'Operational', floor: 'Third Floor Lab Wing', utilizationPct: 68 },
];

const BOOK_TITLES = [
  ['Le Guide Culinaire', 'Auguste Escoffier', 'Food Production'],
  ['The Professional Chef (9th Ed.)', 'Culinary Institute of America', 'Food Production'],
  ['Theory of Cookery', 'Krishna Arora', 'Food Production'],
  ['On Food and Cooking', 'Harold McGee', 'Food Science'],
  ['Hotel Front Office Management', 'James A. Bardi', 'Front Office'],
  ['Check-In Check-Out: Managing Hotel Operations', 'Gary K. Vallen', 'Front Office'],
  ['Food and Beverage Service (9th Ed.)', 'Dennis Lillicrap & John Cousins', 'F&B Service'],
  ['The World Atlas of Wine', 'Hugh Johnson & Jancis Robinson', 'Beverage Studies'],
  ['Professional Baking', 'Wayne Gisslen', 'Bakery & Patisserie'],
  ['Hotel Housekeeping: Operations & Management', 'G. Raghubalan & Smritee Raghubalan', 'Housekeeping'],
  ['Hospitality Management Accounting', 'Martin G. Jagels', 'Hospitality Finance'],
  ['Uniform System of Accounts for the Lodging Industry (USALI)', 'AHLA', 'Hospitality Finance'],
  ['Revenue Management for the Hospitality Industry', 'David K. Hayes', 'Revenue Management'],
  ['Food Safety & HACCP Compliance Guide', 'FSSAI Hospitality Manual', 'Food Safety'],
  ['Modernist Cuisine at Home', 'Nathan Myhrvold', 'Culinary Innovation'],
];

const PRACTICAL_SCENARIO_BLUEPRINTS = [
  ['Front Office Check-In, GRC & Room Allocation', 'front-office', 'Front Office', 100, 'Register an arriving Platinum guest, assign an inspected Executive Club room, collect ID verification, and complete check-in.'],
  ['Walk-In Guest Reservation & Rate Plan Setup', 'reservations', 'Front Office', 100, 'Create a 3-night reservation with Corporate rate plan, CP meal plan, and issue simulated confirmation voucher.'],
  ['Indian Hospitality GST Slab & Folio Calculation', 'billing', 'Hospitality Finance', 100, 'Apply 0%/12%/18% GST brackets across multiple room rates, compute CGST/SGST vs IGST, and verify room folio invoice.'],
  ['Multi-Course Fine Dining POS & Split Check', 'pos', 'F&B Service', 100, 'Punch a 4-guest restaurant order, send KOT to Kitchen Display, apply member discount, and settle split payment.'],
  ['Kitchen Display System (KDS) Priority Bump & Expedite', 'kds', 'Food Production', 100, 'Manage active KOT tickets across Hot Range, Tandoor, and Bakery stations within 15-minute SLA.'],
  ['Restaurant Table Turnover & Silver Service Sequence', 'tables', 'F&B Service', 100, 'Manage table reservation seating, log mise-en-place and 5-step service sequence, and transfer active check.'],
  ['Standardized Recipe Costing & Menu Engineering', 'culinary', 'Food Production', 100, 'Calculate exact portion food cost %, yield loss adjustment, and contribution margin for a signature main course.'],
  ['Butcher Test Yield & HACCP Cooling Exercise', 'culinary', 'Food Production', 100, 'Record raw vs usable poultry yield percentage and verify critical control point cooking temperature (>=75°C).'],
  ['Room Status Audit & Housekeeping Inspection', 'housekeeping', 'Housekeeping', 100, 'Inspect dirty checkout rooms, update linen & minibar checklists, and release clean rooms to Front Office.'],
  ['Express Guest Valet Laundry & Folio Posting', 'laundry', 'Housekeeping', 100, 'Log express 2-hour garment pickup, compute 25% surcharge, advance workflow to Delivered, and post to room folio.'],
  ['Hotel Stores Requisition, PO & Goods Receipt (GRN)', 'inventory-purchase', 'Supply Chain', 100, 'Create PO for low-stock dairy/linen items, process GRN inspection, and verify updated weighted-avg inventory.'],
  ['End-of-Day Night Audit & Cash Register Reconciliation', 'accounting', 'Hospitality Finance', 100, 'Verify pending departures, post daily room tariffs & taxes, balance cash drawer, and roll hotel business date.'],
  ['VIP Guest Complaint De-escalation (LEARN Framework)', 'guest-relations', 'Guest Relations', 100, 'Handle an AC/service failure complaint using all 5 LEARN steps, post service recovery, and draft apology note.'],
  ['Pre-Arrival Concierge & Shift Handover Communication', 'guest-relations', 'Communication', 100, 'Compose a formal VIP pre-arrival email and complete evening shift handover briefing without omissions.'],
];

export function generateInstituteSeedData() {
  const rng = createRng(4202026);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min;
  const today = todayISO();

  // 1. Courses (12) & Subjects (~54)
  const subjects = [];
  const courses = COURSE_CATALOG.map((c, cIdx) => {
    const subjTemplates = [
      ['Front Office Operations & PMS', 'Theory + Lab', 4],
      ['Food Production & Culinary Foundations', 'Theory + Lab', 5],
      ['Food & Beverage Service Craft', 'Theory + Lab', 4],
      ['Accommodation & Housekeeping Ops', 'Theory + Lab', 3],
      ['Hospitality Accounting, GST & Night Audit', 'Theory', 4],
    ];
    const courseSubjects = subjTemplates.slice(0, cIdx < 3 ? 5 : 4).map((st, sIdx) => {
      const subId = `SUB-${c.code}-${sIdx + 1}`;
      const facultyId = `FAC-${String(((cIdx * 3 + sIdx) % 25) + 1).padStart(2, '0')}`;
      const subj = {
        id: subId,
        courseId: c.id,
        code: `${c.code}-${101 + sIdx}`,
        name: st[0],
        type: st[1],
        credits: st[2],
        facultyId,
        semester: ((sIdx % 2) + 1),
      };
      subjects.push(subj);
      return subj;
    });
    return {
      ...c,
      totalFee: c.annualFee + c.labFee,
      subjectCount: courseSubjects.length,
    };
  });

  // 2. Faculty (25)
  const faculty = FACULTY_DATA.map((f, idx) => ({
    id: `FAC-${String(idx + 1).padStart(2, '0')}`,
    employeeCode: `FAC${1001 + idx}`,
    name: f[0],
    department: f[1],
    designation: f[2],
    qualification: f[3],
    experienceYears: f[4],
    salary: f[5],
    email: f[0].toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.+|\.+$/g, '') + '@grandeliteihmct.edu.in',
    phone: `+91 9820${String(10000 + idx * 317).slice(0, 6)}`,
    weeklyHours: 16 + (idx % 7),
    status: 'Active',
    joinedDate: `20${14 + (idx % 10)}-07-01`,
  }));
  // Ensure FAC-01 matches demo login faculty@demo.institute
  faculty[0].email = 'faculty@demo.institute';

  // 3. Employees (15)
  const employees = EMPLOYEE_DATA.map((e, idx) => ({
    id: `EMP-${String(idx + 1).padStart(2, '0')}`,
    employeeCode: `STF${2001 + idx}`,
    name: e[0],
    department: e[1],
    designation: e[2],
    shift: e[3],
    salary: e[4],
    email: e[0].toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.+|\.+$/g, '') + '@grandeliteihmct.edu.in',
    phone: `+91 9819${String(20000 + idx * 419).slice(0, 6)}`,
    status: 'Active',
    leaveBalance: 12 + (idx % 8),
  }));
  employees[0].email = 'admin@demo.institute';
  employees[1].email = 'accounts@demo.institute';

  // 4. Batches (20) mapped across 12 courses
  const batches = [];
  for (let i = 0; i < 20; i++) {
    const course = courses[i % courses.length];
    const yearCycle = i < 6 ? '2024-25' : i < 16 ? '2025-26' : '2026-27';
    const sec = i >= 12 ? 'B' : 'A';
    const coordinator = faculty[i % faculty.length];
    batches.push({
      id: `BAT-${String(i + 1).padStart(2, '0')}`,
      code: `${course.code}-${yearCycle.slice(0, 4)}-${sec}`,
      name: `${course.name.split(' ')[0]} ${course.code} (${yearCycle} Sec ${sec})`,
      courseId: course.id,
      courseName: course.name,
      academicYear: yearCycle,
      semester: yearCycle === '2024-25' ? 4 : yearCycle === '2025-26' ? 2 : 1,
      coordinatorId: coordinator.id,
      coordinatorName: coordinator.name,
      room: `Hall ${101 + (i % 10)}`,
      capacity: 30,
      status: 'Active',
    });
  }

  // 5. Students (500) -> 25 per batch across 20 batches = 500
  const students = [];
  for (let i = 0; i < 500; i++) {
    const batch = batches[Math.floor(i / 25)];
    const course = courses.find((c) => c.id === batch.courseId);
    const id = `GE-2025-${String(i + 1).padStart(3, '0')}`;
    const isDemoStudent = i === 0;
    const fName = isDemoStudent ? 'Aarav' : FIRST_NAMES[i % FIRST_NAMES.length];
    const lName = isDemoStudent ? 'Sharma' : LAST_NAMES[(i * 7 + Math.floor(i / 10)) % LAST_NAMES.length];
    const fullName = `${fName.charAt(0).toUpperCase() + fName.slice(1)} ${lName}`;

    const totalFee = course.totalFee;
    const scholarshipDiscount = i % 10 === 0 ? 20000 : i % 7 === 0 ? 10000 : 0;
    const netFee = totalFee - scholarshipDiscount;
    const hostelResident = i < 84; // 84 out of 100 hostel beds occupied
    const hostelFee = hostelResident ? 60000 : 0;
    const grandPayable = netFee + hostelFee;

    // Paid amount comes from exactly 2 transactions per student = 1,000 fee transactions total!
    const paidTier = i % 5 === 0 ? 1.0 : i % 4 === 0 ? 0.55 : 0.8;
    const paidFee = Math.round((grandPayable * paidTier) / 500) * 500;
    const pendingFee = Math.max(0, grandPayable - paidFee);

    students.push({
      id,
      rollNo: `${batch.code}-${String((i % 25) + 1).padStart(2, '0')}`,
      name: fullName,
      email: isDemoStudent ? 'student@demo.institute' : `${fName.toLowerCase()}.${lName.toLowerCase().replace(/[^a-z]/g, '')}${i + 1}@student.grandelite.edu.in`,
      phone: `+91 98${String(30000000 + i * 17321).slice(0, 8)}`,
      gender: i % 2 === 0 ? 'Male' : 'Female',
      dob: `200${3 + (i % 4)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
      city: CITIES[i % CITIES.length],
      courseId: course.id,
      courseName: course.name,
      batchId: batch.id,
      batchCode: batch.code,
      academicYear: batch.academicYear,
      semester: batch.semester,
      admissionDate: `${batch.academicYear.slice(0, 4)}-07-${String((i % 20) + 5).padStart(2, '0')}`,
      guardianName: `Shri ${lName} Guardian`,
      guardianPhone: `+91 97${String(40000000 + i * 12913).slice(0, 8)}`,
      totalFee: grandPayable,
      scholarshipAmount: scholarshipDiscount,
      paidFee,
      pendingFee,
      hostelResident,
      attendancePct: isDemoStudent ? 91.5 : Number((72 + rng() * 26).toFixed(1)),
      cgpa: isDemoStudent ? 8.9 : Number((6.4 + rng() * 3.4).toFixed(2)),
      status: i > 492 ? 'On Leave' : 'Active',
      practicalScoreAvg: isDemoStudent ? 92 : randInt(72, 96),
      skillBadges: isDemoStudent
        ? ['PMS Front Office Pro', 'GST & Folio Accuracy', 'F&B POS Steward', 'HACCP Safety Certified']
        : i % 3 === 0
        ? ['PMS Front Office Pro', 'F&B Service Silver']
        : ['Hospitality Foundations'],
    });
  }

  // 6. 1,000 Fee Payment Transactions (2 per student = 1,000!)
  const feeTransactions = [];
  const modes = ['UPI', 'Bank Transfer (NEFT/RTGS)', 'Credit/Debit Card', 'Cash', 'Cheque/DD'];
  students.forEach((st, idx) => {
    const firstPay = Math.round(st.paidFee * 0.6);
    const secondPay = st.paidFee - firstPay;
    const monthsOffset = idx % 8;

    feeTransactions.push({
      id: `TXN-${String(idx * 2 + 1).padStart(4, '0')}`,
      receiptNo: `GE-RCP-${String(10001 + idx * 2)}`,
      studentId: st.id,
      studentName: st.name,
      courseId: st.courseId,
      courseName: st.courseName,
      batchId: st.batchId,
      academicYear: st.academicYear,
      date: addDaysISO(today, -(150 - monthsOffset * 12)),
      feeHead: 'Admission & Sem I Tuition Fee',
      description: 'Installment 1 — Tuition & Practical Lab Deposit',
      amount: firstPay,
      mode: modes[idx % modes.length],
      reference: `UTR${20250000 + idx * 2 + 1}`,
      status: 'Paid',
      collectedBy: 'Rajeshwari Kulkarni',
    });

    feeTransactions.push({
      id: `TXN-${String(idx * 2 + 2).padStart(4, '0')}`,
      receiptNo: `GE-RCP-${String(10002 + idx * 2)}`,
      studentId: st.id,
      studentName: st.name,
      courseId: st.courseId,
      courseName: st.courseName,
      batchId: st.batchId,
      academicYear: st.academicYear,
      date: addDaysISO(today, -(70 - (idx % 60))),
      feeHead: st.hostelResident ? 'Sem II Tuition & Hostel Fee' : 'Sem II Tuition & Exam Fee',
      description: 'Installment 2 — Academic & Practical Lab Fee',
      amount: secondPay,
      mode: modes[(idx + 2) % modes.length],
      reference: `UTR${20250000 + idx * 2 + 2}`,
      status: 'Paid',
      collectedBy: 'Rajeshwari Kulkarni',
    });
  });

  // 7. Installment plans (for students with pending fees)
  const installments = students
    .filter((s) => s.pendingFee > 0)
    .slice(0, 120)
    .map((s, idx) => ({
      id: `INS-${String(idx + 1).padStart(3, '0')}`,
      studentId: s.id,
      studentName: s.name,
      batchId: s.batchId,
      installmentNo: 3,
      dueDate: addDaysISO(today, idx % 3 === 0 ? -12 : 18 + (idx % 25)),
      amount: s.pendingFee,
      status: idx % 3 === 0 ? 'Overdue' : 'Upcoming',
    }));

  // 8. Scholarships, Discounts & Refunds
  const scholarships = students
    .filter((s) => s.scholarshipAmount > 0)
    .slice(0, 45)
    .map((s, idx) => ({
      id: `SCH-${String(idx + 1).padStart(3, '0')}`,
      studentId: s.id,
      studentName: s.name,
      schemeName: idx % 3 === 0 ? 'Dean Merit Hospitality Scholarship' : idx % 3 === 1 ? 'Taj Industry Talent Grant' : 'EWS Academic Assistance',
      amount: s.scholarshipAmount,
      academicYear: s.academicYear,
      approvedBy: 'Dr. Vikramaditya Oberoi',
      date: addDaysISO(today, -90),
      status: 'Disbursed',
    }));

  const discounts = [
    { id: 'DSC-01', studentId: 'GE-2025-002', studentName: students[1].name, reason: 'Early Bird Full Fee Waiver', amount: 7500, approvedBy: 'Rajeshwari Kulkarni', date: addDaysISO(today, -65), status: 'Applied' },
    { id: 'DSC-02', studentId: 'GE-2025-005', studentName: students[4].name, reason: 'Sibling Alumni Concession', amount: 12000, approvedBy: 'Dr. Vikramaditya Oberoi', date: addDaysISO(today, -50), status: 'Applied' },
    { id: 'DSC-03', studentId: 'GE-2025-014', studentName: students[13].name, reason: 'National Culinary Olympiad Winner', amount: 15000, approvedBy: 'Dr. Vikramaditya Oberoi', date: addDaysISO(today, -35), status: 'Applied' },
  ];

  const refunds = [
    { id: 'RFD-01', studentId: 'GE-2025-019', studentName: students[18].name, reason: 'Hostel Caution Money Refund', amount: 10000, mode: 'Bank Transfer (NEFT/RTGS)', date: addDaysISO(today, -20), status: 'Processed' },
    { id: 'RFD-02', studentId: 'GE-2025-032', studentName: students[31].name, reason: 'Duplicate Lab Deposit Refund', amount: 4500, mode: 'UPI', date: addDaysISO(today, -9), status: 'Processed' },
  ];

  // 9. 200 Admission Enquiries
  const stages = ['New Enquiry', 'Counselling Scheduled', 'Application Submitted', 'Document Verification', 'Enrolled', 'Lost'];
  const sources = ['Website Form', 'Campus Walk-In', 'NCHMCT Counseling', 'Education Fair', 'Instagram Campaign', 'Alumni Referral'];
  const enquiries = Array.from({ length: 200 }, (_, i) => {
    const course = courses[i % courses.length];
    const stage = i < 40 ? 'New Enquiry' : i < 80 ? 'Counselling Scheduled' : i < 120 ? 'Application Submitted' : i < 145 ? 'Document Verification' : i < 185 ? 'Enrolled' : 'Lost';
    return {
      id: `ENQ-${String(i + 1).padStart(3, '0')}`,
      applicantName: `${FIRST_NAMES[(i * 3) % FIRST_NAMES.length]} ${LAST_NAMES[(i * 5) % LAST_NAMES.length]}`,
      email: `applicant.${i + 1}@maildemo.in`,
      phone: `+91 99${String(10000000 + i * 24117).slice(0, 8)}`,
      city: CITIES[i % CITIES.length],
      interestedCourseId: course.id,
      interestedCourseName: course.name,
      source: sources[i % sources.length],
      stage,
      counsellor: 'Neha Thakur',
      score12thPct: randInt(62, 95),
      enquiryDate: addDaysISO(today, -(i % 90)),
      followUpDate: addDaysISO(today, (i % 10) - 2),
      notes: stage === 'Enrolled' ? 'Converted to Student Admission' : 'Interested in practical kitchen & international internships.',
    };
  });

  // 10. 50 Study Materials
  const studyMaterials = Array.from({ length: 50 }, (_, i) => {
    const subj = subjects[i % subjects.length];
    const course = courses.find((c) => c.id === subj.courseId);
    const fac = faculty[i % faculty.length];
    const types = ['Lecture Notes PDF', 'SOP Manual', 'Recipe Formula Sheet', 'PMS Lab Workbook', 'Case Study Deck'];
    return {
      id: `MAT-${String(i + 1).padStart(2, '0')}`,
      title: `${subj.name} — Module ${(i % 5) + 1}: ${['Core Principles', 'SOP & Guest Etiquette', 'Costing & Controls', 'Equipment & Safety', 'Case Studies'][i % 5]}`,
      courseId: course.id,
      courseName: course.name,
      subjectId: subj.id,
      subjectName: subj.name,
      facultyId: fac.id,
      facultyName: fac.name,
      type: types[i % types.length],
      fileSize: `${(1.2 + (i % 6) * 0.7).toFixed(1)} MB`,
      uploadedDate: addDaysISO(today, -(i % 60)),
      downloads: randInt(35, 320),
      summary: `Comprehensive instructional handout covering standard hospitality workflows, checklists, and exam review points for ${subj.name}.`,
    };
  });

  // 11. Video Lessons (18)
  const videoLessons = [
    { id: 'VID-01', title: 'Five-Star Guest Check-In & PMS Folio Walkthrough', courseId: 'CRS-01', facultyName: 'Prof. Arvind Subramanian', duration: '18:40', category: 'Front Office', chapters: ['Greeting & Verification', 'Room Assignment & Key Encoding', 'Pre-Auth & Welcome Brief'], description: 'Step-by-step demonstration of luxury check-in etiquette, GRC verification, and deposit posting.' },
    { id: 'VID-02', title: 'Classical French Mother Sauces & Emulsions', courseId: 'CRS-01', facultyName: 'Chef Prof. Meenakshi Deshmukh', duration: '24:15', category: 'Food Production', chapters: ['Béchamel & Velouté', 'Espagnole Stock Reduction', 'Hollandaise Temperature Control'], description: 'Live training kitchen demonstration of temperature control and roux ratios for the five mother sauces.' },
    { id: 'VID-03', title: 'Silver Service, Gueridon & Wine Decanting Protocol', courseId: 'CRS-01', facultyName: 'Prof. Natasha Vaz', duration: '21:10', category: 'F&B Service', chapters: ['Mise-en-place Cover', 'Two-Spoon Silver Service', 'Candle Decanting Technique'], description: 'Fine dining service standards demonstrated inside Grand Elite Training Restaurant.' },
    { id: 'VID-04', title: 'Luxury Suite Turnover & Bed Mitering Standard', courseId: 'CRS-01', facultyName: 'Prof. Savitri Nambiar', duration: '16:25', category: 'Housekeeping', chapters: ['Room Entry & Stripping', 'Hospital Corner Bed Making', 'Bathroom Inspection Checklist'], description: '22-minute room turnaround workflow with eco-chemical dilution safety.' },
    { id: 'VID-05', title: 'Night Audit Reconciliation & USALI Revenue Close', courseId: 'CRS-01', facultyName: 'CA Prof. Devendra Gokhale', duration: '26:50', category: 'Hospitality Finance', chapters: ['Pending Departures Check', 'Room & Tax Posting', 'Cash Drop & Flash Report'], description: 'End-of-day hotel audit procedure ensuring zero variance across Rooms, POS, and Cash Register.' },
    { id: 'VID-06', title: 'Artisan Sourdough & Laminated Croissant Dough', courseId: 'CRS-06', facultyName: 'Chef Ranveer Brar-Kulkarni', duration: '29:05', category: 'Bakery & Patisserie', chapters: ['Autolyse & Fermentation', 'Butter Lock-In Folds', 'Proofing & Baking'], description: 'Humidity and temperature precision in artisan viennoiserie production.' },
    { id: 'VID-07', title: 'Indian Hospitality GST Slabs & Tax Invoice Compliance', courseId: 'CRS-09', facultyName: 'CA Prof. Devendra Gokhale', duration: '19:30', category: 'Hospitality Finance', chapters: ['0% / 12% / 18% Tariff Rules', 'CGST+SGST vs IGST', 'Restaurant ITC Rules'], description: 'Practical GST calculation rules for Rooms, Banquets, and F&B outlets.' },
    { id: 'VID-08', title: 'Guest Complaint Recovery with LEARN Methodology', courseId: 'CRS-04', facultyName: 'Prof. Deepika Pillai', duration: '15:45', category: 'Guest Relations', chapters: ['Active Listening & Empathy', 'Service Recovery Empowerment', 'Logbook Follow-Up'], description: 'Roleplay simulations showing effective de-escalation at the Front Desk.' },
  ];

  // 12. 40 Assignments + sample submissions
  const assignments = Array.from({ length: 40 }, (_, i) => {
    const batch = batches[i % batches.length];
    const subj = subjects[i % subjects.length];
    const fac = faculty[i % faculty.length];
    return {
      id: `ASN-${String(i + 1).padStart(2, '0')}`,
      title: `Assignment ${(i % 4) + 1}: ${subj.name} Practical Case`,
      courseId: batch.courseId,
      batchId: batch.id,
      subjectName: subj.name,
      facultyId: fac.id,
      facultyName: fac.name,
      dueDate: addDaysISO(today, i < 8 ? 7 + i : -(i % 25)),
      maxMarks: 25,
      instructions: `Analyze the standard operating procedure for ${subj.name} and submit a structured report with cost/quality metrics.`,
    };
  });

  const assignmentSubmissions = [
    { id: 'ASUB-01', assignmentId: 'ASN-01', studentId: 'GE-2025-001', studentName: 'Aarav Sharma', submittedDate: addDaysISO(today, -3), responseText: 'Prepared full Front Office night-shift handover audit checklist and GST slab matrix.', marksObtained: 23, feedback: 'Excellent structured breakdown and zero calculation errors.', status: 'Graded' },
    { id: 'ASUB-02', assignmentId: 'ASN-21', studentId: 'GE-2025-001', studentName: 'Aarav Sharma', submittedDate: addDaysISO(today, -12), responseText: 'Submitted 5-course silver service mise-en-place floor layout and wine pairing matrix.', marksObtained: 22, feedback: 'Very thorough glassware placement notes.', status: 'Graded' },
    { id: 'ASUB-03', assignmentId: 'ASN-02', studentId: 'GE-2025-002', studentName: students[1].name, submittedDate: addDaysISO(today, -1), responseText: 'Completed standard recipe costing sheet for 50 pax banquet buffet.', marksObtained: null, feedback: '', status: 'Submitted' },
  ];

  // 13. 30 Examinations & Marks + Online Tests
  const exams = Array.from({ length: 30 }, (_, i) => {
    const batch = batches[i % batches.length];
    const subj = subjects[i % subjects.length];
    const isPast = i < 20;
    return {
      id: `EXM-${String(i + 1).padStart(2, '0')}`,
      title: `${isPast ? 'Mid-Semester' : 'End-Semester'} Exam — ${subj.name}`,
      courseId: batch.courseId,
      batchId: batch.id,
      batchCode: batch.code,
      subjectId: subj.id,
      subjectName: subj.name,
      examDate: addDaysISO(today, isPast ? -(15 + (i % 30)) : 10 + (i % 20)),
      type: i % 3 === 0 ? 'Practical & Viva' : 'Theory + Practical',
      theoryMax: 70,
      practicalMax: 30,
      maxMarks: 100,
      status: isPast ? 'Published' : 'Scheduled',
    };
  });

  const examMarks = [];
  exams.filter((e) => e.status === 'Published').forEach((ex, eIdx) => {
    const batchStudents = students.filter((s) => s.batchId === ex.batchId);
    batchStudents.slice(0, 12).forEach((st, sIdx) => {
      const theory = st.id === 'GE-2025-001' ? 61 : randInt(40, 68);
      const practical = st.id === 'GE-2025-001' ? 28 : randInt(18, 29);
      const total = theory + practical;
      const { grade } = calculateGrade(total);
      examMarks.push({
        id: `MRK-${ex.id}-${st.id}`,
        examId: ex.id,
        examTitle: ex.title,
        subjectName: ex.subjectName,
        studentId: st.id,
        studentName: st.name,
        batchId: st.batchId,
        theoryMarks: theory,
        theoryMax: 70,
        practicalMarks: practical,
        practicalMax: 30,
        totalMarks: total,
        maxMarks: 100,
        grade,
        status: total >= 40 ? 'Pass' : 'Fail',
      });
    });
  });

  // Ensure demo student GE-2025-001 has rich published exam results
  exams.slice(0, 4).forEach((ex, idx) => {
    if (!examMarks.some((m) => m.examId === ex.id && m.studentId === 'GE-2025-001')) {
      const theory = 58 + idx * 2;
      const practical = 26 + (idx % 4);
      const total = theory + practical;
      examMarks.push({
        id: `MRK-${ex.id}-GE-2025-001`,
        examId: ex.id,
        examTitle: ex.title,
        subjectName: ex.subjectName,
        studentId: 'GE-2025-001',
        studentName: 'Aarav Sharma',
        batchId: 'BAT-01',
        theoryMarks: theory,
        theoryMax: 70,
        practicalMarks: practical,
        practicalMax: 30,
        totalMarks: total,
        maxMarks: 100,
        grade: calculateGrade(total).grade,
        status: 'Pass',
      });
    }
  });

  const onlineTests = [
    {
      id: 'TST-01',
      title: 'Hospitality GST, USALI & Night Audit Proficiency Test',
      courseId: 'CRS-01',
      batchId: 'BAT-01',
      durationMinutes: 15,
      maxMarks: 20,
      published: true,
      questions: [
        { id: 'Q1', question: 'Under standard Indian GST slabs for hotel accommodation, what GST rate applies to a room tariff of ₹6,800 per night?', options: ['5% without ITC', '12% (6% CGST + 6% SGST)', '18% (9% CGST + 9% SGST)', '28% Luxury Tax'], correctIndex: 1, marks: 5 },
        { id: 'Q2', question: 'What is the primary purpose of running the Night Audit in a hotel PMS?', options: ['Assigning new housekeeping staff', 'Posting room tariffs/taxes, reconciling POS/cash & rolling business date', 'Ordering kitchen perishables', 'Checking out all guests automatically'], correctIndex: 1, marks: 5 },
        { id: 'Q3', question: 'In the LEARN guest complaint recovery framework, what does the letter "R" stand for?', options: ['Refund Immediately', 'React & Resolve with empowered action', 'Report to Police', 'Record Revenue'], correctIndex: 1, marks: 5 },
        { id: 'Q4', question: 'If a restaurant dish has ingredient cost ₹195 and menu price ₹620, what is its Food Cost %?', options: ['24.5%', '31.45%', '42.0%', '18.2%'], correctIndex: 1, marks: 5 },
      ],
    },
    {
      id: 'TST-02',
      title: 'Culinary HACCP & Classical Escoffier Service Quiz',
      courseId: 'CRS-01',
      batchId: 'BAT-01',
      durationMinutes: 10,
      maxMarks: 15,
      published: true,
      questions: [
        { id: 'Q1', question: 'What is the safe minimum internal cooking temperature for poultry per HACCP guidelines?', options: ['55°C', '63°C', '74°C - 75°C', '95°C'], correctIndex: 2, marks: 5 },
        { id: 'Q2', question: 'Which classic mother sauce is thickened with egg yolk and clarified butter emulsion?', options: ['Béchamel', 'Hollandaise', 'Velouté', 'Espagnole'], correctIndex: 1, marks: 5 },
        { id: 'Q3', question: 'Which housekeeping room code indicates a vacant room cleaned and verified by a Floor Supervisor?', options: ['VD', 'OCC', 'VI (Vacant Inspected)', 'OOO'], correctIndex: 2, marks: 5 },
      ],
    },
  ];

  const onlineTestAttempts = [
    { id: 'TATT-01', testId: 'TST-02', studentId: 'GE-2025-001', studentName: 'Aarav Sharma', score: 15, maxMarks: 15, date: addDaysISO(today, -5), answers: [2, 1, 2] },
  ];

  // 14. 50 Practical Training Scenarios
  const practicalScenarios = Array.from({ length: 50 }, (_, i) => {
    const bp = PRACTICAL_SCENARIO_BLUEPRINTS[i % PRACTICAL_SCENARIO_BLUEPRINTS.length];
    const batch = batches[i % batches.length];
    const fac = faculty[i % faculty.length];
    return {
      id: `PRC-${String(i + 1).padStart(2, '0')}`,
      title: `${bp[0]} ${i >= 14 ? `(Scenario #${i + 1})` : ''}`.trim(),
      moduleKey: bp[1],
      department: bp[2],
      maxScore: bp[3],
      description: bp[4],
      batchId: batch.id,
      assignedBy: fac.name,
      dueDate: addDaysISO(today, 5 + (i % 15)),
      difficulty: i % 3 === 0 ? 'Core' : i % 3 === 1 ? 'Intermediate' : 'Advanced Mastery',
      rubric: [
        { criterion: 'SOP & Technical Accuracy', weight: 35 },
        { criterion: 'Financial / GST / Yield Precision', weight: 30 },
        { criterion: 'Hospitality Communication & Etiquette', weight: 20 },
        { criterion: 'Turnaround & Completeness', weight: 15 },
      ],
    };
  });

  // Sample practical submissions (including Aarav Sharma + peers for Faculty evaluation!)
  const practicalSubmissions = [
    {
      id: 'PSUB-001',
      scenarioId: 'PRC-01',
      scenarioTitle: practicalScenarios[0].title,
      moduleKey: 'front-office',
      studentId: 'GE-2025-001',
      studentName: 'Aarav Sharma',
      batchId: 'BAT-01',
      submittedAt: addDaysISO(today, -2),
      notes: 'Checked in Elena Rostova into Room 201 with verified passport, pre-auth deposit ₹4,500, and signed GRC.',
      snapshotSummary: '13 Occupied Rooms | GRC Verified | ₹4,500 Advance Posted',
      status: 'Evaluated',
      scores: { technical: 33, financial: 28, etiquette: 19, turnaround: 14 },
      totalScore: 94,
      facultyRemarks: 'Exemplary front office PMS discipline and VIP preference tracking.',
      evaluatedBy: 'Prof. Arvind Subramanian',
    },
    {
      id: 'PSUB-002',
      scenarioId: 'PRC-03',
      scenarioTitle: practicalScenarios[2].title,
      moduleKey: 'billing',
      studentId: 'GE-2025-001',
      studentName: 'Aarav Sharma',
      batchId: 'BAT-01',
      submittedAt: addDaysISO(today, -1),
      notes: 'Completed GST Slab simulation (₹4,500 @12%, ₹9,500 @18%, ₹900 @0%) and generated simulated tax folio INV-SIM-1001.',
      snapshotSummary: 'GST Lab Verified | Simulated Invoices: 2',
      status: 'Pending Review',
      scores: null,
      totalScore: null,
      facultyRemarks: '',
      evaluatedBy: '',
    },
    {
      id: 'PSUB-003',
      scenarioId: 'PRC-07',
      scenarioTitle: practicalScenarios[6].title,
      moduleKey: 'culinary',
      studentId: 'GE-2025-002',
      studentName: students[1].name,
      batchId: 'BAT-01',
      submittedAt: today,
      notes: 'Submitted Old Delhi Butter Chicken standardized recipe costing (Food Cost 30.8%, Contribution ₹526/portion).',
      snapshotSummary: 'Recipe Card RCP-01 | Food Cost: 30.8%',
      status: 'Pending Review',
      scores: null,
      totalScore: null,
      facultyRemarks: '',
      evaluatedBy: '',
    },
    {
      id: 'PSUB-004',
      scenarioId: 'PRC-12',
      scenarioTitle: practicalScenarios[11].title,
      moduleKey: 'accounting',
      studentId: 'GE-2025-003',
      studentName: students[2].name,
      batchId: 'BAT-01',
      submittedAt: today,
      notes: 'Balanced Night Audit NA-001 with ₹0 cash variance and generated Manager Flash Report.',
      snapshotSummary: 'Night Audit Balanced | Variance ₹0',
      status: 'Pending Review',
      scores: null,
      totalScore: null,
      facultyRemarks: '',
      evaluatedBy: '',
    },
  ];

  // 15. 25 Partners, 100 Internships, 150 Placements
  const partners = PARTNER_HOTELS.map((p, idx) => ({
    id: `PRT-${String(idx + 1).padStart(2, '0')}`,
    name: p[0],
    tier: p[1],
    city: p[2],
    hrContact: p[3],
    hrEmail: p[4],
    openPositions: p[5],
    avgPackage: p[6],
    mouValidTill: '2028-03-31',
    status: 'Active Partner',
  }));

  const internships = Array.from({ length: 100 }, (_, i) => {
    const st = students[i];
    const partner = partners[i % partners.length];
    const depts = ['Front Office & Guest Relations', 'Food Production & Bakery', 'F&B Service & Banquets', 'Housekeeping & Rooms Division'];
    return {
      id: `INT-${String(i + 1).padStart(3, '0')}`,
      studentId: st.id,
      studentName: st.name,
      batchId: st.batchId,
      partnerId: partner.id,
      partnerName: partner.name,
      department: depts[i % depts.length],
      startDate: addDaysISO(today, -(90 - (i % 40))),
      endDate: addDaysISO(today, 90 + (i % 40)),
      stipend: 10000 + (i % 5) * 2000,
      mentorName: partner.hrContact,
      rating: (4.2 + (i % 8) * 0.1).toFixed(1),
      status: i < 35 ? 'Completed' : i < 88 ? 'Ongoing' : 'Scheduled',
    };
  });

  const placements = Array.from({ length: 150 }, (_, i) => {
    const st = students[100 + i];
    const partner = partners[i % partners.length];
    const roles = ['Management Trainee (Rooms)', 'Commis Chef I', 'F&B Service Executive', 'Front Office Associate', 'Guest Relations Executive', 'Assistant Housekeeper'];
    return {
      id: `PLC-${String(i + 1).padStart(3, '0')}`,
      studentId: st.id,
      studentName: st.name,
      courseName: st.courseName,
      partnerId: partner.id,
      partnerName: partner.name,
      roleTitle: roles[i % roles.length],
      packageAnnual: partner.avgPackage - 30000 + (i % 6) * 25000,
      interviewDate: addDaysISO(today, -(45 - (i % 40))),
      status: i < 112 ? 'Offer Accepted' : i < 135 ? 'Shortlisted' : 'Interview Scheduled',
    };
  });

  // 16. 300 Library Books + Book Issues
  const libraryBooks = Array.from({ length: 300 }, (_, i) => {
    const base = BOOK_TITLES[i % BOOK_TITLES.length];
    const vol = Math.floor(i / BOOK_TITLES.length) + 1;
    const totalCopies = 3 + (i % 4);
    const issued = i < 48 ? 1 : 0;
    return {
      id: `LIB-${String(i + 1).padStart(3, '0')}`,
      isbn: `978-93-${String(100000 + i * 37)}`,
      title: vol > 1 ? `${base[0]} (Ed. ${vol})` : base[0],
      author: base[1],
      category: base[2],
      shelf: `R-${String.fromCharCode(65 + (i % 6))}-${(i % 12) + 1}`,
      totalCopies,
      availableCopies: totalCopies - issued,
      status: totalCopies - issued > 0 ? 'Available' : 'All Issued',
    };
  });

  const bookIssues = Array.from({ length: 32 }, (_, i) => {
    const book = libraryBooks[i];
    const st = students[i];
    return {
      id: `BISS-${String(i + 1).padStart(3, '0')}`,
      bookId: book.id,
      bookTitle: book.title,
      borrowerId: st.id,
      borrowerName: st.name,
      issueDate: addDaysISO(today, -(10 + (i % 15))),
      dueDate: addDaysISO(today, i % 5 === 0 ? -3 : 7 + (i % 7)),
      status: i % 5 === 0 ? 'Overdue' : 'Issued',
      fineAmount: i % 5 === 0 ? 60 : 0,
    };
  });

  // 17. 100 Hostel Beds
  const hostelResidentStudents = students.filter((s) => s.hostelResident);
  const hostelBeds = Array.from({ length: 100 }, (_, i) => {
    const isGirlsWing = i >= 50;
    const wing = isGirlsWing ? 'Cauvery Girls Hostel' : 'Nanda Devi Boys Hostel';
    const roomNo = `${isGirlsWing ? 'G' : 'B'}-${101 + Math.floor((i % 50) / 2)}`;
    const bedLabel = i % 2 === 0 ? 'A' : 'B';
    const occupant = i < hostelResidentStudents.length ? hostelResidentStudents[i] : null;
    return {
      id: `BED-${String(i + 1).padStart(3, '0')}`,
      wing,
      roomNumber: roomNo,
      bedCode: `${roomNo}-${bedLabel}`,
      roomType: i % 4 === 0 ? 'AC Twin Sharing' : 'Standard Twin Sharing',
      annualFee: 60000,
      studentId: occupant ? occupant.id : '',
      studentName: occupant ? occupant.name : '',
      status: occupant ? 'Occupied' : i === 98 ? 'Maintenance' : 'Vacant',
      messPlan: occupant ? 'Full Veg/Non-Veg Mess' : '—',
    };
  });

  // 18. 6 Laboratories + Lab Bookings
  const laboratories = LAB_CATALOG;
  const labBookings = [
    { id: 'LRES-01', labId: 'LAB-01', labName: LAB_CATALOG[0].name, batchId: 'BAT-01', batchCode: batches[0].code, facultyName: 'Chef Prof. Meenakshi Deshmukh', date: today, slot: '09:00 AM - 12:00 PM', topic: 'Mother Sauces & Poultry Fabrication', status: 'Confirmed' },
    { id: 'LRES-02', labId: 'LAB-05', labName: LAB_CATALOG[4].name, batchId: 'BAT-01', batchCode: batches[0].code, facultyName: 'Prof. Arvind Subramanian', date: today, slot: '02:00 PM - 04:00 PM', topic: 'Virtual Hotel PMS & Night Audit Simulation', status: 'Confirmed' },
    { id: 'LRES-03', labId: 'LAB-03', labName: LAB_CATALOG[2].name, batchId: 'BAT-02', batchCode: batches[1].code, facultyName: 'Prof. Natasha Vaz', date: addDaysISO(today, 1), slot: '10:30 AM - 01:30 PM', topic: 'Gueridon Flambé & Sommelier Service', status: 'Scheduled' },
  ];

  // 19. Institute Inventory
  const instituteInventory = [
    { id: 'II-01', name: 'Double-Breasted Chef Coat (White)', category: 'Student Uniforms', unit: 'pcs', stockQty: 140, minStock: 40, unitCost: 950, location: 'Central Store' },
    { id: 'II-02', name: 'Mercer Culinary 8-Piece Knife Roll', category: 'Kitchen Lab Kits', unit: 'sets', stockQty: 65, minStock: 20, unitCost: 4200, location: 'Kitchen Store' },
    { id: 'II-03', name: 'Basmati Rice Culinary Training Bulk', category: 'Dry Provisions', unit: 'kg', stockQty: 320, minStock: 80, unitCost: 135, location: 'Dry Ration Store' },
    { id: 'II-04', name: 'Bone China Dinner Plates (10.5")', category: 'F&B Crockery', unit: 'pcs', stockQty: 260, minStock: 100, unitCost: 240, location: 'F&B Lab Store' },
    { id: 'II-05', name: '400-TC Hotel Training Linen Sets', category: 'Housekeeping Lab', unit: 'sets', stockQty: 36, minStock: 15, unitCost: 2800, location: 'Housekeeping Store' },
    { id: 'II-06', name: 'Valrhona Dark Couverture 70%', category: 'Bakery Lab', unit: 'kg', stockQty: 18, minStock: 25, unitCost: 1380, location: 'Bakery Cold Store' },
    { id: 'II-07', name: 'Stainless Steel Bain-Marie GN Pans', category: 'Kitchen Equipment', unit: 'pcs', stockQty: 84, minStock: 20, unitCost: 780, location: 'Kitchen Store' },
    { id: 'II-08', name: 'Riedel Crystal Wine Tasting Glasses', category: 'F&B Glassware', unit: 'pcs', stockQty: 120, minStock: 48, unitCost: 420, location: 'Bar Lab Store' },
  ];

  // 20. Certificates
  const certificates = [
    { id: 'CERT-2025-001', verificationCode: 'GE-VER-88412', studentId: 'GE-2025-001', studentName: 'Aarav Sharma', batchId: 'BAT-01', title: 'HACCP & Hospitality Food Safety Excellence', type: 'Practical Certification', grade: 'Distinction (94%)', issueDate: addDaysISO(today, -18), status: 'Issued' },
    { id: 'CERT-2025-002', verificationCode: 'GE-VER-88419', studentId: 'GE-2025-001', studentName: 'Aarav Sharma', batchId: 'BAT-01', title: 'Virtual Hotel PMS & Night Audit Mastery', type: 'Simulator Competency', grade: 'O Grade', issueDate: addDaysISO(today, -7), status: 'Issued' },
    { id: 'CERT-2025-003', verificationCode: 'GE-VER-88425', studentId: 'GE-2025-002', studentName: students[1].name, batchId: 'BAT-01', title: 'Artisan Patisserie & Viennoiserie Merit', type: 'Practical Certification', grade: 'A+ Distinction', issueDate: addDaysISO(today, -12), status: 'Issued' },
    { id: 'CERT-2025-004', verificationCode: 'GE-VER-88431', studentId: 'GE-2025-004', studentName: students[3].name, batchId: 'BAT-01', title: 'Industrial Training Completion — Taj Hotels', type: 'Internship Certificate', grade: 'Excellent', issueDate: addDaysISO(today, -28), status: 'Issued' },
  ];

  // 21. Institute Income & Expenses
  const incomeExpenses = [
    { id: 'IE-01', date: addDaysISO(today, -25), type: 'Income', category: 'Banquet & Culinary Gala Revenue', description: 'Annual Hospitality Food Festival Ticket & Sponsorships', amount: 420000, mode: 'Bank Transfer (NEFT/RTGS)', reference: 'EVT-2025-01' },
    { id: 'IE-02', date: addDaysISO(today, -20), type: 'Expense', category: 'Faculty & Staff Payroll', description: 'Monthly Faculty & Non-Teaching Payroll Disbursement', amount: 2680000, mode: 'Bank Transfer (NEFT/RTGS)', reference: 'PAY-MAR-25' },
    { id: 'IE-03', date: addDaysISO(today, -14), type: 'Expense', category: 'Culinary & Bakery Lab Raw Materials', description: 'Monthly Kitchen Perishables, Meat, Dairy & Chocolate Supply', amount: 345000, mode: 'Bank Transfer (NEFT/RTGS)', reference: 'LAB-SUP-04' },
    { id: 'IE-04', date: addDaysISO(today, -10), type: 'Income', category: 'Bakery Retail Outlet', description: 'Student Artisan Bakery Campus Counter Monthly Sales', amount: 118500, mode: 'UPI', reference: 'BKR-POS-04' },
    { id: 'IE-05', date: addDaysISO(today, -6), type: 'Expense', category: 'Utilities, Gas & Cold Storage', description: 'Commercial PNG Gas & Cold Room Electricity', amount: 142000, mode: 'NEFT', reference: 'UTIL-04' },
    { id: 'IE-06', date: addDaysISO(today, -2), type: 'Expense', category: 'Library & PMS Software Licensing', description: 'Hospitality Journal Subscriptions & Lab Terminals', amount: 95000, mode: 'Credit Card', reference: 'IT-LIC-09' },
  ];

  // 22. Weekly Timetable
  const timetable = [
    { id: 'TT-01', day: 'Monday', time: '09:00 - 10:30', subject: 'Front Office Operations & PMS', facultyId: 'FAC-02', facultyName: 'Prof. Arvind Subramanian', batchId: 'BAT-01', room: 'Lab PMS-IT-01' },
    { id: 'TT-02', day: 'Monday', time: '11:00 - 01:00', subject: 'Food Production & Culinary Lab', facultyId: 'FAC-01', facultyName: 'Chef Prof. Meenakshi Deshmukh', batchId: 'BAT-01', room: 'Training Kitchen A' },
    { id: 'TT-03', day: 'Tuesday', time: '09:30 - 11:30', subject: 'Food & Beverage Service Craft', facultyId: 'FAC-04', facultyName: 'Prof. Natasha Vaz', batchId: 'BAT-01', room: 'Training Restaurant' },
    { id: 'TT-04', day: 'Tuesday', time: '02:00 - 03:30', subject: 'Hospitality Accounting & GST', facultyId: 'FAC-06', facultyName: 'CA Prof. Devendra Gokhale', batchId: 'BAT-01', room: 'Hall 101' },
    { id: 'TT-05', day: 'Wednesday', time: '09:00 - 12:00', subject: 'Bakery & Patisserie Workshop', facultyId: 'FAC-03', facultyName: 'Chef Ranveer Brar-Kulkarni', batchId: 'BAT-01', room: 'Bakery Studio' },
    { id: 'TT-06', day: 'Thursday', time: '10:00 - 12:00', subject: 'Accommodation & Housekeeping Ops', facultyId: 'FAC-05', facultyName: 'Prof. Savitri Nambiar', batchId: 'BAT-01', room: 'Model Suite Lab' },
    { id: 'TT-07', day: 'Friday', time: '09:00 - 11:00', subject: 'Virtual Hotel Simulation & Night Audit', facultyId: 'FAC-01', facultyName: 'Chef Prof. Meenakshi Deshmukh', batchId: 'BAT-01', room: 'PMS-IT-01' },
    { id: 'TT-08', day: 'Saturday', time: '10:00 - 12:00', subject: 'Industry Guest Lecture & Grooming', facultyId: 'FAC-09', facultyName: 'Prof. Shalini Sengupta', batchId: 'BAT-01', room: 'Grand Auditorium' },
  ];

  // 23. Announcements & Notifications
  const announcements = [
    { id: 'ANN-01', title: 'Taj & Oberoi Pre-Placement Talks — Sem IV & VI', targetBatch: 'All Batches', postedBy: 'Chef Prof. Meenakshi Deshmukh', date: today, priority: 'High', message: 'Pre-placement interviews begin next Monday in the Grand Auditorium. Carry updated Skill Passport & formal blazer.' },
    { id: 'ANN-02', title: 'Virtual Hotel Night Audit & GST Lab Deadline', targetBatch: 'BAT-01', postedBy: 'Chef Prof. Meenakshi Deshmukh', date: addDaysISO(today, -1), priority: 'Medium', message: 'Complete GST Calculation Exercise & submit Night Audit report inside Virtual Hotel Training before Friday 5 PM.' },
    { id: 'ANN-03', title: 'Annual Culinary Heritage Showcase Registrations Open', targetBatch: 'All Batches', postedBy: 'Admin Directorate', date: addDaysISO(today, -3), priority: 'Normal', message: 'Student culinary teams may register with Kitchen Lab Coordinator by end of week.' },
  ];

  const notifications = [
    { id: 'NTF-01', title: '2 Practical Training Submissions awaiting Faculty Review', role: 'faculty', time: '15m ago', read: false },
    { id: 'NTF-02', title: 'GST Lab Exercise assigned by Chef Prof. Meenakshi Deshmukh', role: 'student', time: '1h ago', read: false },
    { id: 'NTF-03', title: '40 Fee Installments overdue (>15 days) in Accounts Ledger', role: 'accountant', time: '2h ago', read: false },
    { id: 'NTF-04', title: 'Bakery Couverture stock below par level (18/25 kg)', role: 'admin', time: '3h ago', read: false },
  ];

  // 24. Initial Attendance Logs (for demo batch BAT-01 & BAT-02)
  const attendanceRecords = [];
  for (let d = 0; d < 5; d++) {
    const date = addDaysISO(today, -d);
    students.slice(0, 25).forEach((st, idx) => {
      attendanceRecords.push({
        id: `ATT-${date}-BAT-01-${st.id}`,
        date,
        batchId: 'BAT-01',
        subjectName: d % 2 === 0 ? 'Front Office Operations & PMS' : 'Food Production & Culinary Lab',
        studentId: st.id,
        studentName: st.name,
        status: idx % 13 === 0 ? 'Absent' : idx % 11 === 0 ? 'Late' : 'Present',
      });
    });
  }

  // 25. Institute Cash Register Shift
  const cashRegisterShifts = [
    {
      id: 'CR-INST-01',
      date: today,
      openedBy: 'Rajeshwari Kulkarni',
      openingBalance: 25000,
      cashInflows: 42500,
      cashOutflows: 6200,
      closingBalance: 61300,
      denominations: { '2000': 0, '500': 98, '200': 42, '100': 35, '50': 8 },
      status: 'Open',
      notes: 'Daily Fee Counter Cash Drawer',
    },
  ];

  const settings = {
    instituteName: 'GRAND ELITE INSTITUTE OF HOTEL MANAGEMENT & CATERING TECHNOLOGY',
    shortName: 'Grand Elite IHMCT',
    academicYear: '2025-26',
    gstin: '27AAACG8942K1Z5',
    defaultLateFeePerDay: 50,
    minAttendancePct: 75,
    passingMarksPct: 40,
    currencySymbol: '₹',
  };

  // Pre-seed independent Virtual Hotel Sandboxes for demo student & submitted peers
  const initialSandboxes = {
    'GE-2025-001': createInitialHotelSandbox('GE-2025-001', 'Aarav Sharma'),
    'GE-2025-002': createInitialHotelSandbox('GE-2025-002', students[1].name),
    'GE-2025-003': createInitialHotelSandbox('GE-2025-003', students[2].name),
  };

  return {
    core: {
      courses,
      subjects,
      batches,
      students,
      enquiries,
      faculty,
      employees,
      feeTransactions,
      installments,
      scholarships,
      discounts,
      refunds,
      incomeExpenses,
      exams,
      examMarks,
      onlineTests,
      onlineTestAttempts,
      certificates,
      partners,
      internships,
      placements,
      libraryBooks,
      bookIssues,
      hostelBeds,
      laboratories,
      labBookings,
      instituteInventory,
      studyMaterials,
      videoLessons,
      videoProgress: { 'VID-01': 100, 'VID-02': 75, 'VID-05': 40 },
      assignments,
      assignmentSubmissions,
      practicalScenarios,
      practicalSubmissions,
      timetable,
      announcements,
      notifications,
      attendanceRecords,
      cashRegisterShifts,
      settings,
      studentResumes: {},
    },
    sandboxes: initialSandboxes,
  };
}
