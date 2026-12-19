/**
 * js/data.js
 * Initial demo dataset generators for AlcottCRM (Data Alcott Systems | WD-CRM-001).
 */

(function (global) {
  function daysAgoISO(days, hour = 10, minute = 30) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  function monthsAgoISO(months, day = 12) {
    const d = new Date();
    d.setMonth(d.getMonth() - months);
    d.setDate(Math.min(day, 28));
    d.setHours(11, 0, 0, 0);
    return d.toISOString();
  }

  function getDefaultUsers() {
    return [
      {
        id: 'USR-101',
        name: 'Ananya Verma',
        email: 'admin@alcott.com',
        password: 'admin123',
        role: 'Admin',
        title: 'CRM Administrator',
        createdAt: monthsAgoISO(5, 3)
      },
      {
        id: 'USR-102',
        name: 'Rohan Kulkarni',
        email: 'manager@alcott.com',
        password: 'manager123',
        role: 'Manager',
        title: 'Sales Operations Manager',
        createdAt: monthsAgoISO(4, 10)
      },
      {
        id: 'USR-103',
        name: 'Meera Nair',
        email: 'agent@alcott.com',
        password: 'agent123',
        role: 'Agent',
        title: 'Account Executive',
        createdAt: monthsAgoISO(3, 15)
      }
    ];
  }

  function getDefaultCustomers() {
    return [
      {
        id: 'CUST-1001',
        name: 'Aarav Mehta',
        email: 'aarav.mehta@nexoratech.io',
        phone: '+91 98201 44510',
        company: 'Nexora Technologies',
        status: 'Active',
        notes: 'Enterprise analytics tier; quarterly review scheduled every Q1/Q3.',
        createdAt: monthsAgoISO(5, 8)
      },
      {
        id: 'CUST-1002',
        name: 'Elena Rostova',
        email: 'elena@cloudbridge.co',
        phone: '+1 415 890 2314',
        company: 'CloudBridge Solutions',
        status: 'Active',
        notes: 'Primary technical sponsor for API integration project.',
        createdAt: monthsAgoISO(4, 14)
      },
      {
        id: 'CUST-1003',
        name: 'Vikramaditya Rao',
        email: 'v.rao@suryalogistics.in',
        phone: '+91 99452 77812',
        company: 'Surya Logistics',
        status: 'Active',
        notes: 'Fleet dashboard rollout completed across 4 hubs.',
        createdAt: monthsAgoISO(4, 21)
      },
      {
        id: 'CUST-1004',
        name: 'Claire Bennett',
        email: 'claire.bennett@brightleaf.org',
        phone: '+44 20 7946 0912',
        company: 'BrightLeaf Retail',
        status: 'Inactive',
        notes: 'Paused subscription during seasonal warehouse restructuring.',
        createdAt: monthsAgoISO(3, 7)
      },
      {
        id: 'CUST-1005',
        name: 'Siddharth Joshi',
        email: 'siddharth@finpulse.com',
        phone: '+91 98114 55390',
        company: 'FinPulse Capital',
        status: 'Active',
        notes: 'Converted from Q2 partner referral; high expansion potential.',
        createdAt: monthsAgoISO(2, 11)
      },
      {
        id: 'CUST-1006',
        name: 'Hannah Kim',
        email: 'hannah.kim@vervehealth.io',
        phone: '+1 212 664 8821',
        company: 'Verve Health Systems',
        status: 'Active',
        notes: 'Requires HIPAA-aligned audit reporting exports monthly.',
        createdAt: monthsAgoISO(2, 24)
      },
      {
        id: 'CUST-1007',
        name: 'Marcus Vance',
        email: 'mvance@ironwoodmfg.com',
        phone: '+1 312 409 7730',
        company: 'Ironwood Manufacturing',
        status: 'Inactive',
        notes: 'Contract expired last month; follow-up planned for next quarter.',
        createdAt: monthsAgoISO(1, 9)
      },
      {
        id: 'CUST-1008',
        name: 'Divya Krishnan',
        email: 'divya@asteriaedu.com',
        phone: '+91 97400 18274',
        company: 'Asteria EdTech',
        status: 'Active',
        notes: 'Using multi-team CRM seats for admissions counseling.',
        createdAt: monthsAgoISO(1, 19)
      },
      {
        id: 'CUST-1009',
        name: 'Daniel Okafor',
        email: 'daniel.o@kestrelenergy.ng',
        phone: '+234 803 412 9087',
        company: 'Kestrel Energy',
        status: 'Active',
        notes: 'Recently onboarded; training workshop delivered to 12 users.',
        createdAt: daysAgoISO(12, 14, 15)
      },
      {
        id: 'CUST-1010',
        name: 'Nadia Al-Mansoor',
        email: 'nadia@oasisventures.ae',
        phone: '+971 50 482 1190',
        company: 'Oasis Ventures',
        status: 'Active',
        notes: 'Signed annual Pro plan after executive product demo.',
        createdAt: daysAgoISO(4, 11, 20)
      }
    ];
  }

  function getDefaultLeads() {
    return [
      {
        id: 'LEAD-2001',
        name: 'Sophia Lin',
        email: 'sophia.lin@vertexcloud.com',
        phone: '+1 415 555 0198',
        company: 'Vertex Cloud',
        source: 'Website',
        status: 'Qualified',
        value: 14500,
        notes: 'Requested custom SLA pricing and technical security sheet.',
        createdAt: daysAgoISO(18, 9, 45)
      },
      {
        id: 'LEAD-2002',
        name: 'Kabir Malhotra',
        email: 'kabir@zenithpay.in',
        phone: '+91 98220 31450',
        company: 'ZenithPay',
        source: 'Referral',
        status: 'Qualified',
        value: 22000,
        notes: 'Referred by Aarav Mehta. Ready for final proposal review.',
        createdAt: daysAgoISO(10, 15, 20)
      },
      {
        id: 'LEAD-2003',
        name: 'Lucas Meyer',
        email: 'lucas.meyer@nordicfreight.de',
        phone: '+49 30 901820',
        company: 'Nordic Freight',
        source: 'Event',
        status: 'Contacted',
        value: 9800,
        notes: 'Met at SaaS Expo; introductory discovery call completed.',
        createdAt: daysAgoISO(14, 11, 0)
      },
      {
        id: 'LEAD-2004',
        name: 'Priya Deshmukh',
        email: 'priya@greengrid.co.in',
        phone: '+91 98801 66234',
        company: 'GreenGrid Renewables',
        source: 'Social Media',
        status: 'New',
        value: 7500,
        notes: 'Downloaded CRM ROI whitepaper via LinkedIn campaign.',
        createdAt: daysAgoISO(3, 16, 10)
      },
      {
        id: 'LEAD-2005',
        name: 'Nadia Al-Mansoor',
        email: 'nadia@oasisventures.ae',
        phone: '+971 50 482 1190',
        company: 'Oasis Ventures',
        source: 'Partner',
        status: 'Converted',
        value: 18500,
        notes: 'Converted to customer CUST-1010 after annual contract sign-off.',
        createdAt: daysAgoISO(22, 10, 0),
        convertedCustomerId: 'CUST-1010',
        convertedAt: daysAgoISO(4, 11, 20)
      },
      {
        id: 'LEAD-2006',
        name: 'Ethan Brooks',
        email: 'ebrooks@redstonelegal.com',
        phone: '+1 646 392 4410',
        company: 'Redstone Legal',
        source: 'Cold Call',
        status: 'Lost',
        value: 6200,
        notes: 'Chose an industry-specific legacy legal suite due to billing module.',
        createdAt: daysAgoISO(30, 13, 30)
      },
      {
        id: 'LEAD-2007',
        name: 'Tanya Kapoor',
        email: 'tanya@velocecommerce.com',
        phone: '+91 99100 54821',
        company: 'Veloce Commerce',
        source: 'Website',
        status: 'New',
        value: 11200,
        notes: 'Submitted demo request for 25-seat customer support & CRM bundle.',
        createdAt: daysAgoISO(1, 14, 5)
      },
      {
        id: 'LEAD-2008',
        name: 'Daniel Okafor',
        email: 'daniel.o@kestrelenergy.ng',
        phone: '+234 803 412 9087',
        company: 'Kestrel Energy',
        source: 'Referral',
        status: 'Converted',
        value: 16000,
        notes: 'Successfully onboarded as CUST-1009.',
        createdAt: daysAgoISO(28, 12, 0),
        convertedCustomerId: 'CUST-1009',
        convertedAt: daysAgoISO(12, 14, 15)
      }
    ];
  }

  function getDefaultInteractions() {
    return [
      {
        id: 'INT-3001',
        customerId: 'CUST-1010',
        type: 'Meeting',
        date: daysAgoISO(1, 15, 0),
        description: 'Executive kick-off meeting with Oasis Ventures team to finalize user roles and onboarding timeline.'
      },
      {
        id: 'INT-3002',
        customerId: 'CUST-1001',
        type: 'Call',
        date: daysAgoISO(2, 11, 30),
        description: 'Quarterly check-in call with Aarav Mehta. Discussed adding 5 more analyst seats next month.'
      },
      {
        id: 'INT-3003',
        customerId: 'CUST-1006',
        type: 'Email',
        date: daysAgoISO(3, 17, 15),
        description: 'Sent updated compliance documentation and CSV audit report guide to Hannah Kim.'
      },
      {
        id: 'INT-3004',
        customerId: 'CUST-1009',
        type: 'Meeting',
        date: daysAgoISO(5, 13, 45),
        description: 'Delivered live training workshop for 12 Kestrel Energy sales coordinators.'
      },
      {
        id: 'INT-3005',
        customerId: 'CUST-1002',
        type: 'Call',
        date: daysAgoISO(7, 10, 0),
        description: 'Resolved webhook retry question with CloudBridge engineering lead.'
      },
      {
        id: 'INT-3006',
        customerId: 'CUST-1005',
        type: 'Email',
        date: daysAgoISO(9, 16, 20),
        description: 'Shared Q3 product roadmap and early-access invite for automated lead scoring.'
      },
      {
        id: 'INT-3007',
        customerId: 'CUST-1003',
        type: 'Call',
        date: daysAgoISO(13, 14, 10),
        description: 'Follow-up call with Vikramaditya regarding hub-level CSV exports.'
      },
      {
        id: 'INT-3008',
        customerId: 'CUST-1008',
        type: 'Email',
        date: daysAgoISO(16, 9, 50),
        description: 'Confirmed renewal invoice and seat allocation for Asteria EdTech.'
      }
    ];
  }

  global.CRMSeedData = {
    getDefaultUsers,
    getDefaultCustomers,
    getDefaultLeads,
    getDefaultInteractions
  };
})(window);
