import {
  Customer,
  Employee,
  ExpenseRecord,
  InventoryItem,
  MeasurementProfile,
  Order,
  PaymentRecord,
} from '../types';
import { todayISO, tomorrowISO } from '../utils/formatters';
import { getDB } from '../db/database';

function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function loadOptionalDemoData(): Promise<void> {
  const db = await getDB();
  const today = todayISO();
  const tomorrow = tomorrowISO();
  const yesterday = addDaysISO(-1);
  const twoDaysAgo = addDaysISO(-2);
  const threeDaysLater = addDaysISO(3);
  const now = new Date().toISOString();

  const customers: Customer[] = [
    {
      id: 'CUST-0001',
      name: 'নুসরাত জাহান (Nusrat Jahan)',
      mobile: '01712345678',
      address: 'বারেন্ডা, কাশিমপুর, গাজীপুর',
      gender: 'female',
      registrationDate: twoDaysAgo,
      notes: 'পছন্দ: লুজ ফিটিং কামিজ, প্লেইন নেক',
      createdAt: addDaysISO(-5) + 'T10:00:00.000Z',
    },
    {
      id: 'CUST-0002',
      name: 'রফিকুল ইসলাম (Rafiqul Islam)',
      mobile: '01819876543',
      address: 'কলোয়ালা পাড়া, কাশিমপুর, গাজীপুর',
      gender: 'male',
      registrationDate: yesterday,
      notes: 'নিয়মিত কাস্টমার — শার্ট ও পাঞ্জাবি',
      createdAt: addDaysISO(-4) + 'T11:30:00.000Z',
    },
    {
      id: 'CUST-0003',
      name: 'ফারহানা আক্তার (Farhana Akter)',
      mobile: '01911223344',
      address: 'কোনাবাড়ি রোড, গাজীপুর',
      gender: 'female',
      registrationDate: today,
      notes: 'বিয়ের ব্লাউজ অর্ডার',
      createdAt: addDaysISO(-2) + 'T14:00:00.000Z',
    },
  ];

  const measurements: MeasurementProfile[] = [
    {
      id: 'meas_demo_1',
      customerId: 'CUST-0001',
      customerName: 'নুসরাত জাহান (Nusrat Jahan)',
      garmentId: 'kameez',
      garmentNameEn: 'Kameez',
      garmentNameBn: 'কামিজ',
      profileName: 'রেগুলার কামিজ',
      unit: 'inch',
      basis: 'body',
      values: {
        fullLength: 43,
        chest: 38,
        waist: 33,
        hip: 41,
        shoulder: 14.5,
        armhole: 16.5,
        neckWidth: 6,
        frontNeckDepth: 6.5,
        backNeckDepth: 4,
        sleeveLength: 18,
        sleeveOpening: 9.5,
        upperArm: 13,
        wrist: 7.5,
        bottomWidth: 24,
        waistLength: 15,
        hipDepth: 21,
      },
      customFields: [],
      notes: 'সাইড কাটে পাইপিং হবে',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'meas_demo_2',
      customerId: 'CUST-0002',
      customerName: 'রফিকুল ইসলাম (Rafiqul Islam)',
      garmentId: 'shirt',
      garmentNameEn: 'Shirt',
      garmentNameBn: 'শার্ট',
      profileName: 'অফিস শার্ট',
      unit: 'inch',
      basis: 'finished',
      values: {
        fullLength: 29.5,
        chest: 41,
        waist: 38,
        hip: 41,
        shoulder: 18,
        neck: 16,
        armhole: 19,
        sleeveLength: 24.5,
        cuff: 9.5,
        bottomWidth: 21,
      },
      customFields: [],
      notes: 'বাম পাশে পকেট',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const orders: Order[] = [
    {
      id: 'KEYA-000001',
      customerId: 'CUST-0001',
      customerName: 'নুসরাত জাহান (Nusrat Jahan)',
      customerMobile: '01712345678',
      customerAddress: 'বারেন্ডা, কাশিমপুর, গাজীপুর',
      orderDate: twoDaysAgo,
      deliveryDate: today,
      items: [
        {
          id: 'item_d1',
          garmentId: 'kameez',
          garmentNameEn: 'Kameez',
          garmentNameBn: 'কামিজ',
          quantity: 2,
          sewingCharge: 500,
          additionalCharge: 100,
          discount: 0,
          lineTotal: 1100,
          measurementProfileId: 'meas_demo_1',
          measurementSnapshot: measurements[0].values,
          measurementUnit: 'inch',
          measurementBasis: 'body',
          instructions: 'গলায় লেস ও পাইপিং',
        },
        {
          id: 'item_d2',
          garmentId: 'salwar',
          garmentNameEn: 'Salwar',
          garmentNameBn: 'সালোয়ার',
          quantity: 2,
          sewingCharge: 250,
          additionalCharge: 0,
          discount: 0,
          lineTotal: 500,
          instructions: 'বেল্ট ইলাস্টিক',
        },
      ],
      totalAmount: 1550,
      discount: 50,
      paidAmount: 800,
      dueAmount: 750,
      paymentMethod: 'bKash',
      status: 'Ready for Delivery',
      specialInstructions: 'আজ সন্ধ্যায় ডেলিভারি',
      statusHistory: [
        { status: 'New Order', date: twoDaysAgo },
        { status: 'Cutting', date: yesterday },
        { status: 'Ready for Delivery', date: today },
      ],
      createdAt: twoDaysAgo + 'T09:00:00.000Z',
      updatedAt: today + 'T09:00:00.000Z',
    },
    {
      id: 'KEYA-000002',
      customerId: 'CUST-0002',
      customerName: 'রফিকুল ইসলাম (Rafiqul Islam)',
      customerMobile: '01819876543',
      customerAddress: 'কলোয়ালা পাড়া, কাশিমপুর, গাজীপুর',
      orderDate: yesterday,
      deliveryDate: tomorrow,
      items: [
        {
          id: 'item_d3',
          garmentId: 'shirt',
          garmentNameEn: 'Shirt',
          garmentNameBn: 'শার্ট',
          quantity: 2,
          sewingCharge: 450,
          additionalCharge: 0,
          discount: 0,
          lineTotal: 900,
          measurementProfileId: 'meas_demo_2',
          measurementSnapshot: measurements[1].values,
          measurementUnit: 'inch',
          measurementBasis: 'finished',
          instructions: 'চায়না কলার',
        },
      ],
      totalAmount: 900,
      discount: 0,
      paidAmount: 400,
      dueAmount: 500,
      paymentMethod: 'Cash',
      status: 'Sewing',
      specialInstructions: '',
      statusHistory: [
        { status: 'New Order', date: yesterday },
        { status: 'Sewing', date: today },
      ],
      createdAt: yesterday + 'T12:00:00.000Z',
      updatedAt: today + 'T10:00:00.000Z',
    },
    {
      id: 'KEYA-000003',
      customerId: 'CUST-0003',
      customerName: 'ফারহানা আক্তার (Farhana Akter)',
      customerMobile: '01911223344',
      customerAddress: 'কোনাবাড়ি রোড, গাজীপুর',
      orderDate: addDaysISO(-4),
      deliveryDate: yesterday,
      items: [
        {
          id: 'item_d4',
          garmentId: 'blouse',
          garmentNameEn: 'Blouse',
          garmentNameBn: 'ব্লাউজ',
          quantity: 1,
          sewingCharge: 450,
          additionalCharge: 150,
          discount: 0,
          lineTotal: 600,
          instructions: 'পিছনে ডরি ও লটকন',
        },
      ],
      totalAmount: 600,
      discount: 0,
      paidAmount: 300,
      dueAmount: 300,
      paymentMethod: 'Nagad',
      status: 'Cutting',
      specialInstructions: 'আর্জেন্ট অর্ডার',
      statusHistory: [
        { status: 'New Order', date: addDaysISO(-4) },
        { status: 'Cutting', date: yesterday },
      ],
      createdAt: addDaysISO(-4) + 'T15:00:00.000Z',
      updatedAt: yesterday + 'T15:00:00.000Z',
    },
    {
      id: 'KEYA-000004',
      customerId: 'CUST-0002',
      customerName: 'রফিকুল ইসলাম (Rafiqul Islam)',
      customerMobile: '01819876543',
      customerAddress: 'কলোয়ালা পাড়া, কাশিমপুর, গাজীপুর',
      orderDate: addDaysISO(-6),
      deliveryDate: addDaysISO(-2),
      deliveredAt: addDaysISO(-2),
      items: [
        {
          id: 'item_d5',
          garmentId: 'panjabi',
          garmentNameEn: 'Panjabi',
          garmentNameBn: 'পাঞ্জাবি',
          quantity: 1,
          sewingCharge: 650,
          additionalCharge: 100,
          discount: 50,
          lineTotal: 700,
        },
      ],
      totalAmount: 700,
      discount: 0,
      paidAmount: 700,
      dueAmount: 0,
      paymentMethod: 'Cash',
      status: 'Delivered',
      specialInstructions: '',
      statusHistory: [
        { status: 'New Order', date: addDaysISO(-6) },
        { status: 'Delivered', date: addDaysISO(-2) },
      ],
      createdAt: addDaysISO(-6) + 'T11:00:00.000Z',
      updatedAt: addDaysISO(-2) + 'T18:00:00.000Z',
    },
    {
      id: 'KEYA-000005',
      customerId: 'CUST-0001',
      customerName: 'নুসরাত জাহান (Nusrat Jahan)',
      customerMobile: '01712345678',
      customerAddress: 'বারেন্ডা, কাশিমপুর, গাজীপুর',
      orderDate: today,
      deliveryDate: threeDaysLater,
      items: [
        {
          id: 'item_d6',
          garmentId: 'gown',
          garmentNameEn: 'Gown',
          garmentNameBn: 'গাউন',
          quantity: 1,
          sewingCharge: 1200,
          additionalCharge: 200,
          discount: 0,
          lineTotal: 1400,
        },
      ],
      totalAmount: 1400,
      discount: 0,
      paidAmount: 500,
      dueAmount: 900,
      paymentMethod: 'Cash',
      status: 'New Order',
      specialInstructions: 'আস্তর কাপড় কাস্টমারের',
      statusHistory: [{ status: 'New Order', date: today }],
      createdAt: today + 'T08:30:00.000Z',
      updatedAt: today + 'T08:30:00.000Z',
    },
  ];

  const payments: PaymentRecord[] = [
    { id: 'pay_d1', orderId: 'KEYA-000001', customerId: 'CUST-0001', customerName: 'নুসরাত জাহান (Nusrat Jahan)', amount: 800, date: twoDaysAgo, method: 'bKash', category: 'Advance Payment', notes: 'অর্ডার অগ্রিম', createdAt: twoDaysAgo + 'T09:05:00.000Z' },
    { id: 'pay_d2', orderId: 'KEYA-000002', customerId: 'CUST-0002', customerName: 'রফিকুল ইসলাম (Rafiqul Islam)', amount: 400, date: yesterday, method: 'Cash', category: 'Advance Payment', notes: 'অর্ডার অগ্রিম', createdAt: yesterday + 'T12:05:00.000Z' },
    { id: 'pay_d3', orderId: 'KEYA-000003', customerId: 'CUST-0003', customerName: 'ফারহানা আক্তার (Farhana Akter)', amount: 300, date: addDaysISO(-4), method: 'Nagad', category: 'Advance Payment', notes: 'অর্ডার অগ্রিম', createdAt: addDaysISO(-4) + 'T15:05:00.000Z' },
    { id: 'pay_d4', orderId: 'KEYA-000004', customerId: 'CUST-0002', customerName: 'রফিকুল ইসলাম (Rafiqul Islam)', amount: 700, date: addDaysISO(-2), method: 'Cash', category: 'Delivery Payment', notes: 'সম্পূর্ণ পরিশোধ', createdAt: addDaysISO(-2) + 'T18:05:00.000Z' },
    { id: 'pay_d5', orderId: 'KEYA-000005', customerId: 'CUST-0001', customerName: 'নুসরাত জাহান (Nusrat Jahan)', amount: 500, date: today, method: 'Cash', category: 'Advance Payment', notes: 'অর্ডার অগ্রিম', createdAt: today + 'T08:35:00.000Z' },
  ];

  const expenses: ExpenseRecord[] = [
    { id: 'exp_d1', category: 'Thread', amount: 450, date: yesterday, method: 'Cash', notes: 'বিভিন্ন রঙের সুতা', createdAt: yesterday + 'T14:00:00.000Z' },
    { id: 'exp_d2', category: 'Electricity', amount: 950, date: twoDaysAgo, method: 'bKash', notes: 'মাসিক বিদ্যুৎ বিল', createdAt: twoDaysAgo + 'T16:00:00.000Z' },
    { id: 'exp_d3', category: 'Lace', amount: 380, date: today, method: 'Cash', notes: 'গোল্ডেন লেস ও বোতাম', createdAt: today + 'T09:15:00.000Z' },
  ];

  const inventory: InventoryItem[] = [
    { id: 'inv_d1', name: 'সাদা সুতার রিল (White Thread)', category: 'Sewing Thread', quantity: 24, unit: 'pcs', purchasePrice: 18, sellingPrice: 25, supplier: 'গাজীপুর মার্কেট', purchaseDate: yesterday, lowStockThreshold: 10, createdAt: now, updatedAt: now },
    { id: 'inv_d2', name: 'গোল্ডেন লেস (Golden Lace)', category: 'Lace', quantity: 6, unit: 'yard', purchasePrice: 40, sellingPrice: 60, supplier: 'কাশিমপুর বাজার', purchaseDate: twoDaysAgo, lowStockThreshold: 10, createdAt: now, updatedAt: now },
    { id: 'inv_d3', name: 'বকরম / ইন্টারলাইনিং (Interlining)', category: 'Interlining', quantity: 15, unit: 'meter', purchasePrice: 55, sellingPrice: 80, supplier: 'কোনাবাড়ি ট্রেডার্স', purchaseDate: yesterday, lowStockThreshold: 5, createdAt: now, updatedAt: now },
    { id: 'inv_d4', name: 'শার্টের বোতাম (Pearl Buttons)', category: 'Buttons', quantity: 8, unit: 'packet', purchasePrice: 25, sellingPrice: 40, supplier: 'গাজীপুর মার্কেট', purchaseDate: twoDaysAgo, lowStockThreshold: 10, createdAt: now, updatedAt: now },
  ];

  const employees: Employee[] = [
    { id: 'EMP-001', name: 'মোঃ কামাল হোসেন (Kamal Hossain)', mobile: '01722334455', address: 'কাশিমপুর, গাজীপুর', workType: 'কাটিং মাস্টার (Cutting)', payType: 'salary', rate: 16000, completedCount: 18, paidAmount: 8000, paymentHistory: [{ id: 'ep_1', amount: 8000, date: twoDaysAgo, method: 'Cash', note: 'অগ্রিম বেতন' }], createdAt: now },
    { id: 'EMP-002', name: 'সালমা খাতুন (Salma Khatun)', mobile: '01833445566', address: 'বারেন্ডা, গাজীপুর', workType: 'সেলাই অপারেটর (Sewing)', payType: 'piece', rate: 120, completedCount: 14, paidAmount: 1000, paymentHistory: [{ id: 'ep_2', amount: 1000, date: yesterday, method: 'bKash', note: 'সাপ্তাহিক মজুরি' }], createdAt: now },
  ];

  const writeAll = async (store: string, items: unknown[]) => {
    const tx = db.transaction(store, 'readwrite');
    for (const item of items) await tx.store.put(item);
    await tx.done;
  };

  await Promise.all([
    writeAll('customers', customers),
    writeAll('measurements', measurements),
    writeAll('orders', orders),
    writeAll('payments', payments),
    writeAll('expenses', expenses),
    writeAll('inventory', inventory),
    writeAll('employees', employees),
  ]);

  const txC = db.transaction('counters', 'readwrite');
  await txC.store.put({ key: 'customer', value: 3 });
  await txC.store.put({ key: 'order', value: 5 });
  await txC.done;
}
