const UserService = require('./userService.js');
const ClientService = require('./clientService.js');

class SeedService {
  static async seedAdminUsers() {
    console.log('Starting admin user seeding...');
    
    const adminUsers = [
      {
        email: 'admin@auroralink.com',
        password: 'admin123',
        name: 'System Administrator',
        role: 'admin'
      },
      {
        email: 'john.admin@auroralink.com',
        password: 'admin123',
        name: 'John Admin',
        role: 'admin'
      }
    ];

    const results = [];
    
    for (const userData of adminUsers) {
      try {
        const existingUser = await UserService.getByEmail(userData.email);
        if (existingUser) {
          console.log(`Admin user ${userData.email} already exists, skipping...`);
          results.push({ email: userData.email, status: 'exists' });
          continue;
        }

        const user = await UserService.create(userData);
        console.log(`Admin user created: ${user.email}`);
        results.push({ email: user.email, status: 'created' });
      } catch (error) {
        console.error(`Failed to create admin user ${userData.email}:`, error.message);
        results.push({ email: userData.email, status: 'failed', error: error.message });
      }
    }

    console.log('Admin user seeding completed');
    return results;
  }

  static async seedTestData() {
    console.log('Starting test data seeding...');
    
    const testUsers = [
      {
        email: 'client1@techcorp.com',
        password: 'client123',
        name: 'Sarah Johnson',
        role: 'client'
      },
      {
        email: 'client2@startupxyz.com',
        password: 'client123',
        name: 'Mike Chen',
        role: 'client'
      },
      {
        email: 'engineer1@example.com',
        password: 'engineer123',
        name: 'Alex Rodriguez',
        role: 'engineer'
      },
      {
        email: 'engineer2@example.com',
        password: 'engineer123',
        name: 'Emma Davis',
        role: 'engineer'
      }
    ];

    const testClients = [
      {
        companyName: 'TechCorp Inc.',
        contactName: 'Sarah Johnson',
        email: 'contact@techcorp.com',
        phone: '+1 (555) 123-4567',
        address: {
          street: '123 Tech Street',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94105',
          country: 'USA'
        },
        status: 'active',
        activeContracts: 3,
        totalSpent: 45000,
        notes: 'Premium client with multiple ongoing projects'
      },
      {
        companyName: 'StartupXYZ',
        contactName: 'Mike Chen',
        email: 'hello@startupxyz.com',
        phone: '+1 (555) 987-6543',
        address: {
          street: '456 Innovation Ave',
          city: 'Austin',
          state: 'TX',
          zipCode: '73301',
          country: 'USA'
        },
        status: 'active',
        activeContracts: 1,
        totalSpent: 12000,
        notes: 'Fast-growing startup focused on mobile applications'
      },
      {
        companyName: 'Enterprise Solutions Ltd',
        contactName: 'Robert Wilson',
        email: 'contact@enterprisesolutions.com',
        phone: '+1 (555) 456-7890',
        address: {
          street: '789 Business Blvd',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        status: 'active',
        activeContracts: 2,
        totalSpent: 28000,
        notes: 'Large enterprise client with complex requirements'
      },
      {
        companyName: 'Digital Innovations Co',
        contactName: 'Lisa Anderson',
        email: 'info@digitalinnovations.com',
        phone: '+1 (555) 321-0987',
        address: {
          street: '321 Digital Way',
          city: 'Seattle',
          state: 'WA',
          zipCode: '98101',
          country: 'USA'
        },
        status: 'inactive',
        activeContracts: 0,
        totalSpent: 8500,
        notes: 'Previous client, project completed successfully'
      }
    ];

    const results = {
      users: [],
      clients: []
    };
    
    // Seed test users
    for (const userData of testUsers) {
      try {
        const existingUser = await UserService.getByEmail(userData.email);
        if (existingUser) {
          console.log(`Test user ${userData.email} already exists, skipping...`);
          results.users.push({ email: userData.email, status: 'exists' });
          continue;
        }

        const user = await UserService.create(userData);
        console.log(`Test user created: ${user.email}`);
        results.users.push({ email: user.email, status: 'created' });
      } catch (error) {
        console.error(`Failed to create test user ${userData.email}:`, error.message);
        results.users.push({ email: userData.email, status: 'failed', error: error.message });
      }
    }

    // Seed test clients
    for (const clientData of testClients) {
      try {
        const existingClient = await ClientService.getAll({ search: clientData.email });
        if (existingClient.length > 0) {
          console.log(`Test client ${clientData.companyName} already exists, skipping...`);
          results.clients.push({ companyName: clientData.companyName, status: 'exists' });
          continue;
        }

        const client = await ClientService.create(clientData);
        console.log(`Test client created: ${client.companyName}`);
        results.clients.push({ companyName: client.companyName, status: 'created' });
      } catch (error) {
        console.error(`Failed to create test client ${clientData.companyName}:`, error.message);
        results.clients.push({ companyName: clientData.companyName, status: 'failed', error: error.message });
      }
    }

    console.log('Test data seeding completed');
    return results;
  }
}

module.exports = SeedService;