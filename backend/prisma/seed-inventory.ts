import { PrismaClient, PlotStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function ensureTower(propertyId: number, towerName: string, towerNumber: string, endFloors: number) {
  const existing = await prisma.tower.findFirst({
    where: { propertyId, towerName },
  });
  if (existing) return existing;
  return prisma.tower.create({
    data: {
      propertyId,
      towerName,
      towerNumber,
      startFloors: 1,
      endFloors,
      totalTower: 1,
    },
  });
}

async function ensureFloor(propertyId: number, towerId: number, floorNumber: string, totalFlats: string) {
  const existing = await prisma.floor.findFirst({
    where: { propertyId, towerId, floorNumber },
  });
  if (existing) return existing;
  return prisma.floor.create({
    data: {
      propertyId,
      towerId,
      floorNumber,
      floorName: `Floor ${floorNumber}`,
      totalFlats,
      floorType: 'Residential',
    },
  });
}

async function ensureUnitCategory(
  propertyId: number,
  towerId: number,
  name: string,
  carpetArea: string,
  superArea: string,
  totalCost: string,
  unitType: string
) {
  const existing = await prisma.unitCategory.findFirst({
    where: { propertyId, name },
  });
  if (existing) return existing;
  return prisma.unitCategory.create({
    data: {
      propertyId,
      towerId,
      name,
      carpetArea,
      builtUpArea: superArea,
      superArea,
      balconyArea: '60',
      commonArea: '120',
      wallMeasurement: '9 inch',
      type: unitType === 'Shop' ? 'Commercial' : 'Residential',
      totalFlats: '12',
      totalWashrooms: unitType === '1 BHK' ? '1' : '2',
      unitType,
      startFloor: '1',
      endFloor: '8',
      maxUnitRate: '5500',
      unitCost: totalCost,
      otherCost: '150000',
      totalCost,
      amenitiesUnit: 'Clubhouse, Parking',
    },
  });
}

async function ensurePlot(params: {
  propertyId: number;
  towerId: number;
  floorId: number;
  unitCategoryId: number;
  plotName: string;
  plotNumber: string;
  costPer: string;
  status: PlotStatus;
  type: string;
}) {
  const existing = await prisma.plot.findFirst({
    where: {
      propertyId: params.propertyId,
      towerId: params.towerId,
      plotNumber: params.plotNumber,
    },
  });
  if (existing) return existing;
  const isCustomEnum = params.status === ('Hold' as PlotStatus) || params.status === ('Agreement' as PlotStatus);
  const created = await prisma.plot.create({
    data: {
      propertyId: params.propertyId,
      towerId: params.towerId,
      floorId: params.floorId,
      unitCategoryId: params.unitCategoryId,
      plotName: params.plotName,
      plotNumber: params.plotNumber,
      costPer: params.costPer,
      type: params.type,
      status: isCustomEnum ? PlotStatus.Available : params.status,
      customerStatus: isCustomEnum ? PlotStatus.Available : params.status,
    },
  });
  if (isCustomEnum) {
    await prisma.$executeRaw`UPDATE plots SET status = ${params.status}, customer_status = ${params.status} WHERE id = ${created.id}`;
  }
  return created;
}

async function main() {
  const properties = await prisma.property.findMany({ orderBy: { id: 'asc' } });
  if (properties.length === 0) {
    console.log('No properties found; skipping inventory seed.');
    return;
  }

  const greens = properties.find((p) => p.projectName.toLowerCase().includes('greens')) || properties[0];
  const heights = properties.find((p) => p.projectName.toLowerCase().includes('heights')) || properties[1] || properties[0];

  // 1. BhumiOne Greens -> Wing A (Floors 1..6, 4 units/floor) & Wing B (Floors 1..5, 2 units/floor)
  const wingA = await ensureTower(greens.id, 'Wing A', 'A', 6);
  const wingB = await ensureTower(greens.id, 'Wing B', 'B', 5);

  const cat1Bhk = await ensureUnitCategory(greens.id, wingA.id, '1 BHK Prime', '435', '650', '3575000', '1 BHK');
  const cat2Bhk = await ensureUnitCategory(greens.id, wingA.id, '2 BHK Classic', '680', '1050', '5775000', '2 BHK');
  const cat3Bhk = await ensureUnitCategory(greens.id, wingB.id, '3 BHK Luxury', '980', '1480', '8436000', '3 BHK');
  const catShop = await ensureUnitCategory(greens.id, wingB.id, 'Retail Shop', '320', '480', '4320000', 'Shop');

  const wingAStatuses: Record<string, PlotStatus> = {
    '601': PlotStatus.Available,
    '602': 'Hold' as PlotStatus,
    '603': PlotStatus.Available,
    '604': PlotStatus.Available,
    '501': PlotStatus.Available,
    '502': PlotStatus.Available,
    '503': 'Agreement' as PlotStatus,
    '504': PlotStatus.Available,
    '401': PlotStatus.Available,
    '402': PlotStatus.Booked,
    '403': PlotStatus.Available,
    '404': PlotStatus.Available,
    '301': PlotStatus.Registered,
    '302': PlotStatus.Available,
    '303': PlotStatus.Available,
    '304': PlotStatus.Booked,
    '201': PlotStatus.Available,
    '202': PlotStatus.Posession,
    '203': PlotStatus.Available,
    '204': PlotStatus.Available,
    '101': PlotStatus.Available,
    '102': PlotStatus.Booked,
    '103': PlotStatus.Available,
    '104': PlotStatus.Cancelled,
  };

  for (let fl = 1; fl <= 6; fl++) {
    const floor = await ensureFloor(greens.id, wingA.id, String(fl), '4');
    for (let u = 1; u <= 4; u++) {
      const num = `${fl}0${u}`;
      const is1Bhk = u === 1 || u === 4;
      await ensurePlot({
        propertyId: greens.id,
        towerId: wingA.id,
        floorId: floor.id,
        unitCategoryId: is1Bhk ? cat1Bhk.id : cat2Bhk.id,
        plotName: `A-${num}`,
        plotNumber: num,
        costPer: '5500',
        status: wingAStatuses[num] || PlotStatus.Available,
        type: 'Residential',
      });
    }
  }

  const wingBStatuses: Record<string, PlotStatus> = {
    '501': PlotStatus.Blocked,
    '502': PlotStatus.Available,
    '401': PlotStatus.Booked,
    '402': PlotStatus.Available,
    '301': 'Hold' as PlotStatus,
    '302': PlotStatus.Available,
    '201': PlotStatus.Available,
    '202': PlotStatus.Registered,
    '101': PlotStatus.Available,
    '102': PlotStatus.Available,
  };

  for (let fl = 1; fl <= 5; fl++) {
    const floor = await ensureFloor(greens.id, wingB.id, String(fl), '2');
    for (let u = 1; u <= 2; u++) {
      const num = `${fl}0${u}`;
      await ensurePlot({
        propertyId: greens.id,
        towerId: wingB.id,
        floorId: floor.id,
        unitCategoryId: fl === 1 ? catShop.id : cat3Bhk.id,
        plotName: `B-${num}`,
        plotNumber: num,
        costPer: fl === 1 ? '9000' : '5700',
        status: wingBStatuses[num] || PlotStatus.Available,
        type: fl === 1 ? 'Commercial' : 'Residential',
      });
    }
  }

  // 2. BhumiOne Heights -> Wing A (Floors 1..4, 3 units/floor)
  const hWingA = await ensureTower(heights.id, 'Wing A', 'HA', 4);
  const hCat2Bhk = await ensureUnitCategory(heights.id, hWingA.id, '2 BHK Elite', '710', '1120', '6160000', '2 BHK');
  const hCat3Bhk = await ensureUnitCategory(heights.id, hWingA.id, '3 BHK Sky', '990', '1540', '8778000', '3 BHK');

  for (let fl = 1; fl <= 4; fl++) {
    const floor = await ensureFloor(heights.id, hWingA.id, String(fl), '3');
    for (let u = 1; u <= 3; u++) {
      const num = `${fl}0${u}`;
      const st =
        fl === 4 && u === 2
          ? ('Hold' as PlotStatus)
          : fl === 3 && u === 1
            ? ('Agreement' as PlotStatus)
            : fl === 2 && u === 3
              ? PlotStatus.Posession
              : fl === 1 && u === 2
                ? PlotStatus.Blocked
                : PlotStatus.Available;
      await ensurePlot({
        propertyId: heights.id,
        towerId: hWingA.id,
        floorId: floor.id,
        unitCategoryId: u === 3 ? hCat3Bhk.id : hCat2Bhk.id,
        plotName: `H-${num}`,
        plotNumber: num,
        costPer: '5600',
        status: st,
        type: 'Residential',
      });
    }
  }

  const total = await prisma.plot.count();
  console.log(`Seed complete. Total plots in database: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
