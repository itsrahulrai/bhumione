import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('[Seed] Database already seeded, skipping.');
    return;
  }

  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      empcode: 'EMP-001',
      firstName: 'BhumiOne',
      lastName: 'Admin',
      designation: 'Managing Director',
      email: 'admin@bhumione.com',
      password: adminPassword,
      phone: '9876543210',
      role: 'admin',
      status: 'active',
    },
  });

  const crmUser = await prisma.user.create({
    data: {
      empcode: 'EMP-002',
      firstName: 'Sales',
      lastName: 'Executive',
      designation: 'Senior Sales Manager',
      email: 'user@bhumione.com',
      password: userPassword,
      phone: '9876543211',
      role: 'crmuser',
      status: 'active',
    },
  });

  const statesData = ['Bihar', 'Jharkhand', 'Uttar Pradesh', 'Haryana', 'Maharashtra'];
  const states: Record<string, number> = {};
  for (const name of statesData) {
    const s = await prisma.state.create({ data: { name } });
    states[name] = s.id;
  }

  const cityDefs = [
    ['Patna', 'Bihar'],
    ['Gaya', 'Bihar'],
    ['Muzaffarpur', 'Bihar'],
    ['Ranchi', 'Jharkhand'],
    ['Jamshedpur', 'Jharkhand'],
    ['Noida', 'Uttar Pradesh'],
    ['Lucknow', 'Uttar Pradesh'],
    ['Varanasi', 'Uttar Pradesh'],
    ['Gurugram', 'Haryana'],
    ['Pune', 'Maharashtra'],
  ];

  const cities: Record<string, { id: number; stateId: number }> = {};
  for (const [city, st] of cityDefs) {
    const c = await prisma.city.create({ data: { city, stateId: states[st] } });
    cities[city] = { id: c.id, stateId: states[st] };
  }

  const projects = [
    ['BhumiOne Residency', 'Residential', 'Patna', 'Bailey Road', 'under_construction', 85000000],
    ['BhumiOne Greens', 'Residential & Commercial', 'Noida', 'Sector 78', 'in_progress', 62000000],
    ['BhumiOne Heights', 'Residential', 'Ranchi', 'Kanke Road', 'under_construction', 74000000],
    ['BhumiOne Plaza', 'Commercial', 'Lucknow', 'Gomti Nagar', 'completed', 95000000],
    ['BhumiOne Enclave', 'Residential', 'Patna', 'Boring Road', 'in_progress', 56000000],
    ['BhumiOne Meadows', 'Plotting & Villas', 'Gaya', 'Bodhgaya Road', 'under_construction', 48000000],
    ['BhumiOne Galleria', 'Commercial', 'Gurugram', 'Sohna Road', 'completed', 99000000],
    ['BhumiOne Sapphire', 'Residential', 'Pune', 'Hinjewadi', 'in_progress', 88000000],
    ['BhumiOne Arcade', 'Commercial', 'Varanasi', 'Sigra', 'under_construction', 51000000],
    ['BhumiOne Orchid', 'Residential', 'Jamshedpur', 'Bistupur', 'completed', 67000000],
  ] as const;

  const propertyIds: number[] = [];
  const towerIds: number[] = [];
  const ucIds: number[] = [];
  const floorIds: number[] = [];
  const plotIds: number[] = [];

  for (let i = 0; i < projects.length; i++) {
    const [name, ptype, cityName, locality, status, cost] = projects[i];
    const prop = await prisma.property.create({
      data: {
        projectName: name,
        totalTower: String((i % 3) + 1),
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        projectType: ptype,
        startDate: `2025-0${(i % 9) + 1}-01`,
        endDate: `2027-1${i % 3}-28`,
        totalCost: cost,
        totalArea: String(30000 + i * 2500),
        openArea: String(10000 + i * 800),
        builtUpArea: String(20000 + i * 1700),
        roadSize: i % 2 === 0 ? '40 ft' : '60 ft',
        status,
        totalFlats: String(60 + i * 10),
        reraNumber: `RERA-BHUMI-${101 + i}`,
        address: `${locality}, ${cityName}`,
        stateId: cities[cityName].stateId,
        cityId: cities[cityName].id,
        locality,
        projectAmenities: 'Clubhouse, Swimming Pool, Gym, 24x7 Security, Power Backup',
        projectFeatures: 'Earthquake Resistant RCC, Rainwater Harvesting, Solar Lights',
        image: '/bhumi-one.png',
      },
    });
    propertyIds.push(prop.id);

    const tower = await prisma.tower.create({
      data: {
        propertyId: prop.id,
        towerName: `Tower A - Block ${i + 1}`,
        towerNumber: 'TWN01',
        startFloors: 0,
        endFloors: 10,
        totalTower: 2,
      },
    });
    towerIds.push(tower.id);

    const ucTypes = ['2BHK', '3BHK', '4BHK', 'Shop', '2BHK', '3BHK', 'Office', '2BHK', 'Shop', '3BHK'];
    const uType = ucTypes[i];
    const uc = await prisma.unitCategory.create({
      data: {
        propertyId: prop.id,
        towerId: tower.id,
        name: `${uType} Series ${i + 1}`,
        carpetArea: String(750 + i * 90),
        builtUpArea: String(920 + i * 100),
        superArea: String(1100 + i * 120),
        balconyArea: '95',
        commonArea: '160',
        wallMeasurement: '9 inch outer / 4.5 inch inner',
        type: uType,
        eastFacing: i % 2 === 0 ? 'Yes' : null,
        northFacing: i % 2 !== 0 ? 'Yes' : null,
        totalFlats: '20',
        totalWashrooms: String((i % 3) + 1),
        unitType: ['Shop', 'Office'].includes(uType) ? 'Commercial' : 'Residential',
        startFloor: '1',
        endFloor: '10',
        maxUnitRate: String(4800 + i * 150),
        unitCost: String((1100 + i * 120) * (4800 + i * 150)),
        otherCost: '250000',
        totalCost: String((1100 + i * 120) * (4800 + i * 150) + 250000),
        studyRoom: i % 3 === 0 ? 'Yes' : 'No',
        servantRoom: i % 4 === 0 ? 'Yes' : 'No',
        groundFloor: 'No',
        amenitiesUnit: 'Modular Kitchen, Video Door Phone',
      },
    });
    ucIds.push(uc.id);

    const floor = await prisma.floor.create({
      data: {
        propertyId: prop.id,
        towerId: tower.id,
        floorNumber: String((i % 5) + 1),
        floorName: `Floor ${(i % 5) + 1}`,
        totalFlats: '6',
        floorType: ['Shop', 'Office'].includes(uType) ? 'Commercial' : 'Residential',
      },
    });
    floorIds.push(floor.id);

    await prisma.parking.create({
      data: {
        type: i % 2 === 0 ? 'cover' : 'open',
        propertyId: prop.id,
        towerId: tower.id,
        floorNumber: i % 2 === 0 ? 0 : null,
        parkingName: i % 2 === 0 ? `B0|Parking-${i + 1}|C|B` : `Open Parking ${i + 1}`,
        parkingType: i % 2 === 0 ? 'mixed' : null,
        carSpaces: 25 + i * 4,
        bikeSpaces: 40 + i * 5,
      },
    });

    await prisma.builder.create({
      data: {
        propertyId: prop.id,
        builderName: `BhumiOne Infra Developers - Unit ${i + 1}`,
        gstNo: `10AAACB123${i}F1Z5`,
        address: `${locality}, ${cityName}`,
      },
    });

    await prisma.bankDetail.create({
      data: {
        propertyId: prop.id,
        bankName: i % 2 === 0 ? 'HDFC Bank' : 'State Bank of India',
        accountNo: `5020004589120${i}`,
        accountHolder: 'BhumiOne Developers Pvt. Ltd.',
        branchName: `${cityName} Main Branch`,
        ifscCode: i % 2 === 0 ? `HDFC000123${i}` : `SBIN000123${i}`,
        city: cityName,
      },
    });

    await prisma.projectSetting.create({
      data: {
        propertyId: prop.id,
        towerId: tower.id,
        name: `PLC Charge ${i + 1}`,
        value: `${120 + i * 20} / Sq.Ft`,
        description: `Preferential Location Charge for ${name}`,
      },
    });

    await prisma.letterTerm.create({
      data: {
        propertyId: prop.id,
        name: `Allotment Terms - ${name}`,
        termsAndConditions: 'All payments via RTGS/NEFT/Cheque in favor of BhumiOne Developers Pvt. Ltd.',
      },
    });

    await prisma.callReminder.create({
      data: {
        propertyId: prop.id,
        reminderType: `Installment Reminder #${i + 1}`,
        jobType: i % 2 === 0 ? 'Automated' : 'Manual',
        startDay: '3',
        repeatDays: '7',
      },
    });

    const plan = await prisma.paymentPlan.create({
      data: {
        propertyId: prop.id,
        name: `CLP Plan - ${name}`,
        code: `CLP-2025-0${i + 1}`,
        isDefault: i === 0,
        description: `Construction linked payment plan for ${name}`,
      },
    });

    await prisma.paymentPlanStage.createMany({
      data: [
        { paymentPlanId: plan.id, stageName: 'Booking Amount', percent: 10, duration: 0, startStage: true },
        { paymentPlanId: plan.id, stageName: 'Allotment', percent: 15, duration: 30, startStage: false },
        { paymentPlanId: plan.id, stageName: 'Superstructure', percent: 50, duration: 180, startStage: false },
        { paymentPlanId: plan.id, stageName: 'Possession', percent: 25, duration: 365, startStage: false },
      ],
    });
  }

  const statuses = [
    'Available', 'Booked', 'Blocked', 'Registered', 'Posession',
    'Available', 'Booked', 'Available', 'Transferred', 'Available',
    'OwnerFlat', 'Available', 'Booked', 'Available', 'Registered',
  ] as const;

  for (let i = 0; i < 15; i++) {
    const pIdx = i % 10;
    const plot = await prisma.plot.create({
      data: {
        propertyId: propertyIds[pIdx],
        towerId: towerIds[pIdx],
        floorId: floorIds[pIdx],
        unitCategoryId: ucIds[pIdx],
        plotName: `Flat ${101 + i}`,
        plotNumber: String(101 + i),
        costPer: String(4800 + pIdx * 150),
        startFloor: (i % 5) + 1,
        endFloor: (i % 5) + 1,
        type: 'Residential',
        seriesType: 'numeric',
        status: statuses[i],
        customerStatus: statuses[i],
      },
    });
    plotIds.push(plot.id);
  }

  const agentNames = [
    'Rajesh Kumar', 'Sandeep Verma', 'Manoj Tiwari', 'Deepak Jha', 'Neha Gupta',
    'Rohan Sinha', 'Metro Realty Partners', 'Skyline Estates', 'Prime Nest Advisors', 'Horizon Hub',
  ];
  for (let i = 0; i < agentNames.length; i++) {
    const isCompany = i >= 6;
    await prisma.agent.create({
      data: {
        agentId: `AGT-${String(i + 1).padStart(3, '0')}`,
        agentType: isCompany ? 'company' : 'individual',
        agentName: isCompany ? null : agentNames[i],
        agentPhone: isCompany ? null : `987654321${i}`,
        agentEmail: isCompany ? null : `agent${i + 1}@bhumione.com`,
        agentAddress: isCompany ? null : `Patna Sector ${i + 1}`,
        agentPanNo: isCompany ? null : `ABCDE123${i}F`,
        agentReraRegistration: isCompany ? null : `BRERAAGT00${11 + i}`,
        companyName: isCompany ? agentNames[i] : null,
        authorizeDirector: isCompany ? `Director ${i + 1}` : null,
        companyMobile: isCompany ? `981122334${i}` : null,
        companyEmail: isCompany ? `partner${i + 1}@bhumione.com` : null,
        companyAddress: isCompany ? 'Boring Road, Patna' : null,
        companyReraRegistration: isCompany ? `BRERAAGT00${21 + i}` : null,
      },
    });
  }

  const leads = [
    ['Vikram', 'Singh', 'Software Engineer', 'Website', 'hot', 'accepted', 'visited', 'Patna', '6500000'],
    ['Priya', 'Sharma', 'Doctor', 'Referral', 'warm', 'pending', 'pending', 'Noida', '9500000'],
    ['Ankit', 'Mishra', 'Business Owner', 'Walk-in', 'hot', 'accepted', 'booked', 'Patna', '6200000'],
    ['Rahul', 'Verma', 'Bank Manager', 'Facebook Ads', 'warm', 'accepted', 'visited', 'Lucknow', '7200000'],
    ['Sneha', 'Patel', 'Architect', 'Instagram', 'cold', 'pending', 'pending', 'Pune', '8500000'],
    ['Karan', 'Malhotra', 'CA', 'Google Ads', 'hot', 'accepted', 'booked', 'Gurugram', '11000000'],
    ['Pooja', 'Kumari', 'Professor', 'Website', 'warm', 'accepted', 'visited', 'Ranchi', '5400000'],
    ['Amitabh', 'Roy', 'Contractor', 'Agent', 'hot', 'accepted', 'booked', 'Patna', '7800000'],
    ['Nidhi', 'Agarwal', 'Designer', 'Referral', 'cold', 'rejected', 'pending', 'Noida', '6000000'],
    ['Saurabh', 'Jain', 'IT Consultant', 'Walk-in', 'warm', 'pending', 'visited', 'Gaya', '4800000'],
    ['Meera', 'Nair', 'HR Manager', 'Website', 'hot', 'accepted', 'visited', 'Pune', '8900000'],
    ['Vivek', 'Pandey', 'Govt Officer', 'Newspaper', 'warm', 'accepted', 'pending', 'Varanasi', '5500000'],
  ] as const;

  for (let i = 0; i < leads.length; i++) {
    const [fn, ln, prof, src, st, ld, ss, cityName, budget] = leads[i];
    const pIdx = i % 10;
    await prisma.enquiry.create({
      data: {
        assignId: i % 2 === 0 ? admin.id : crmUser.id,
        firstName: fn,
        lastName: ln,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}@example.com`,
        profession: prof,
        mobile: `98350112${String(10 + i).padStart(2, '0')}`,
        street: `Sector ${i + 1}`,
        town: cityName,
        stateId: cities[cityName].stateId,
        cityId: cities[cityName].id,
        sourceOfInquiry: src,
        status: st,
        lead: ld,
        salesStatus: ss,
        inquiryDate: `2026-11-${String(15 + (i % 15)).padStart(2, '0')}`,
        inquiryTime: '11:30',
        propertyId: propertyIds[pIdx],
        towerId: towerIds[pIdx],
        floorId: String(floorIds[pIdx]),
        flatId: plotIds[i],
        budget,
        remarks: `Interested in ${projects[pIdx][0]}`,
      },
    });
  }

  for (let i = 0; i < 10; i++) {
    const [fn, ln, , , , , , cityName] = leads[i];
    await prisma.customerInformation.create({
      data: {
        userId: crmUser.id,
        plotNumber: 101 + i,
        name: `${fn} ${ln}`,
        mobile: `97080445${String(10 + i).padStart(2, '0')}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}@example.com`,
        address: `Main Road, ${cityName}`,
        state: 'Bihar',
        city: cityName,
        pincode: `80000${i}`,
        dob: `198${i}-05-15`,
        agentname: agentNames[i],
        panno: `BQPPM432${i}K`,
      },
    });
  }

  console.log('[Seed] BhumiOne database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
