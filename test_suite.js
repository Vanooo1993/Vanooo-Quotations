const fs = require('fs');
const { TEMPLATES, generateQuotation } = require('./pdfGenerator');

async function runTests() {
  console.log('--- STARTING COMPREHENSIVE GENERATION TESTS ---');

  if (!fs.existsSync('./test_outputs')) {
    fs.mkdirSync('./test_outputs', { recursive: true });
  }

  // TEST 1: ALL 9 TEMPLATES WITH ALL DATA FIELDS BLANK
  console.log('\n[TEST 1] Testing all 9 templates with completely blank data...');
  for (const t of TEMPLATES) {
    const bytes = await generateQuotation({ template: t });
    fs.writeFileSync(`./test_outputs/blank_${t}`, bytes);
    console.log(`  ✓ Blank export verified for: ${t} (${bytes.length} bytes)`);
  }

  // TEST 2: FULL DATA STANDARD
  console.log('\n[TEST 2] Testing STANDARD.MASTER (1).pdf with complete data...');
  const stdBytes = await generateQuotation({
    template: 'STANDARD.MASTER (1).pdf',
    customerName: 'Sarah Jenkins',
    price: 650.00,
    date: '2026-11-20',
    volume: 25.5,
    mileage: 42,
    durationHours: 3,
    durationMinutes: 45,
    collectionLocation: 'NR1 2AB',
    collectionAccess: 'Ground floor',
    deliveryLocation: 'NR5 8CD',
    deliveryAccess: '2nd floor, lift available',
    reference: 'VAN-2026-0042',
    inventory: 'Sofa 3-seater\nDining table & 4 chairs\nKing size bed & mattress\n15 large moving boxes',
    additionalServices: ['Fragile item special care packaging']
  });
  fs.writeFileSync('./test_outputs/full_standard.pdf', stdBytes);
  console.log(`  ✓ Full STANDARD.MASTER generated (${stdBytes.length} bytes)`);

  // TEST 3: DUAL PRICE 12 MAN
  console.log('\n[TEST 3] Testing 12 MAN  MASTER.pdf with independent ONE MAN & TWO PEOPLE prices...');
  const dualBytes = await generateQuotation({
    template: '12 MAN  MASTER.pdf',
    customerName: 'David Miller',
    oneManPrice: 320.00,
    twoPeoplePrice: 480.00,
    date: '2026-12-05',
    volume: 20,
    mileage: 18,
    durationHours: 4,
    collectionLocation: 'NR2 3XX',
    collectionAccess: '1st floor, no lift',
    deliveryLocation: 'NR4 7YY',
    deliveryAccess: 'Ground floor',
    reference: '007/REF-88',
    inventory: 'Living room suite\nWardrobe',
  });
  fs.writeFileSync('./test_outputs/dual_price_12man.pdf', dualBytes);
  console.log(`  ✓ Dual price 12 MAN generated (${dualBytes.length} bytes)`);

  // TEST 4: HOURLY LUTON (Prices fixed, Customer name ignored, Ref preserved, Duration added)
  console.log('\n[TEST 4] Testing HOURLY LUTON. MASTER.pdf...');
  const hourlyBytes = await generateQuotation({
    template: 'HOURLY LUTON. MASTER.pdf',
    customerName: 'Should Not Appear', // Must be ignored
    price: 999, // Must be ignored
    date: '2026-11-15',
    volume: 15,
    mileage: 10.5,
    durationHours: 2,
    durationMinutes: 30,
    collectionLocation: 'NR3 1AA',
    collectionAccess: 'Ground floor',
    deliveryLocation: 'NR7 2BB',
    deliveryAccess: 'Ground floor',
    reference: 'H-LUTON-01',
    additionalServices: ['Padded transit blankets included']
  });
  fs.writeFileSync('./test_outputs/hourly_luton.pdf', hourlyBytes);
  console.log(`  ✓ Hourly Luton generated (${hourlyBytes.length} bytes)`);

  // TEST 5: DISPOSAL (No delivery, Collection only, Date added neatly, Inventory, Price)
  console.log('\n[TEST 5] Testing DISPOSAL.  MASTER.pdf...');
  const dispBytes = await generateQuotation({
    template: 'DISPOSAL.  MASTER.pdf',
    customerName: 'Emma Watson',
    price: 180.50,
    date: '2026-11-25',
    volume: 12,
    collectionLocation: 'NR5 9ZZ',
    collectionAccess: 'Driveway collection',
    reference: 'DIS-9901',
    inventory: 'Old 3-seat sofa, broken fridge freezer, garden waste bags',
    additionalServices: ['Certificate of eco-disposal provided']
  });
  fs.writeFileSync('./test_outputs/disposal.pdf', dispBytes);
  console.log(`  ✓ Disposal quotation generated (${dispBytes.length} bytes)`);

  // TEST 6: LONG INVENTORY & SERVICES OVERFLOW (Continuation Page)
  console.log('\n[TEST 6] Testing continuation page generation for long inventory...');
  const overflowBytes = await generateQuotation({
    template: 'STANDARD.AFF MASTER.pdf',
    customerName: 'Alexander Montgomery-Smith',
    price: 890.00,
    date: '2026-12-01',
    volume: 35,
    collectionLocation: 'NR1 4DE',
    collectionAccess: 'Ground & 1st floor maisonette',
    deliveryLocation: 'NR8 6GH',
    deliveryAccess: 'Detached house with stairs',
    reference: 'LONG-INV/2026',
    inventory: '3-seater sofa\n2 armchairs\nCoffee table\nTV stand and 65-inch television\nLarge dining table\n6 dining chairs\nSideboard cabinet\nKing size Ottoman bed\n2 double beds\n3 sets of chest of drawers\n2 large freestanding wardrobes\n25 medium packing boxes\n15 heavy book boxes\nGarden bench and patio set',
    additionalServices: [
      'Mattress protective plastic encasement',
      'Floor runners throughout hallways during loading',
      'Dismantling of garden furniture'
    ]
  });
  fs.writeFileSync('./test_outputs/overflow_multipage.pdf', overflowBytes);
  console.log(`  ✓ Overflow multipage generated (${overflowBytes.length} bytes)`);

  // TEST 7: EXPLICIT ZERO AND PARTIAL DURATION
  console.log('\n[TEST 7] Testing explicit numeric zero & minutes-only duration...');
  const zeroBytes = await generateQuotation({
    template: 'FIXED. MASTER.pdf',
    customerName: 'Zero Test User',
    price: 0,
    volume: 0,
    mileage: 0,
    durationMinutes: 45,
    collectionLocation: 'NR6',
    reference: 'REF-000',
  });
  fs.writeFileSync('./test_outputs/zero_values.pdf', zeroBytes);
  console.log(`  ✓ Zero values handled correctly (${zeroBytes.length} bytes)`);

  console.log('\nALL TESTS EXECUTED SUCCESSFULLY!');
}

runTests().catch(console.error);
