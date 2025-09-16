const mongoose = require('mongoose');
const Event = require('../models/Event');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Sample events data for Tamil Nadu districts
const tamilNaduEvents = [
    // Chennai Events
    {
        title: 'Chennai Music Season 2024',
        description: 'The most prestigious Carnatic music festival in South India featuring renowned artists from across the globe. Experience the rich tradition of South Indian classical music.',
        category: 'music',
        location: {
            district: 'Chennai',
            venue: 'Music Academy',
            address: 'TTK Road, Royapettah, Chennai - 600014'
        },
        dateTime: {
            start: new Date('2025-12-15T18:00:00'),
            end: new Date('2025-12-15T21:00:00')
        },
        pricing: {
            tiers: [
                { name: 'General', price: 500, totalSeats: 200, availableSeats: 200, benefits: [] },
                { name: 'Premium', price: 1000, totalSeats: 100, availableSeats: 100, benefits: ['Reserved seating', 'Program booklet'] },
                { name: 'VIP', price: 2000, totalSeats: 50, availableSeats: 50, benefits: ['Front row seats', 'Meet & greet', 'Refreshments'] }
            ]
        },
        organizer: {
            name: 'Music Academy Chennai',
            contact: { email: 'info@musicacademy.in', phone: '044-2811-2231' }
        },
        tags: ['carnatic', 'classical', 'traditional', 'music'],
        featured: true,
        language: 'Tamil'
    },
    {
        title: 'Chennai Book Fair 2024',
        description: 'Tamil Nadu\'s largest book exhibition featuring books in Tamil, English, and other regional languages. Meet your favorite authors and discover new titles.',
        category: 'cultural',
        location: {
            district: 'Chennai',
            venue: 'YMCA Grounds',
            address: 'Nandanam, Chennai - 600035'
        },
        dateTime: {
            start: new Date('2025-11-20T10:00:00'),
            end: new Date('2025-12-05T20:00:00')
        },
        pricing: {
            tiers: [
                { name: 'Entry', price: 20, totalSeats: 5000, availableSeats: 5000, benefits: [] },
                { name: 'Premium Pass', price: 100, totalSeats: 500, availableSeats: 500, benefits: ['Author meet access', 'Priority entry'] }
            ]
        },
        organizer: {
            name: 'Booksellers and Publishers Association of South India',
            contact: { email: 'info@chennaibookfair.com', phone: '044-2434-4519' }
        },
        tags: ['books', 'literature', 'tamil', 'cultural'],
        featured: true,
        language: 'Tamil'
    },

    // Coimbatore Events
    {
        title: 'Coimbatore Food Festival',
        description: 'Celebrate the culinary heritage of Kongu Nadu with traditional and modern fusion dishes from renowned chefs and local food artisans.',
        category: 'festivals',
        location: {
            district: 'Coimbatore',
            venue: 'Codissia Trade Fair Complex',
            address: 'Avinashi Road, Coimbatore - 641014'
        },
        dateTime: {
            start: new Date('2025-12-08T11:00:00'),
            end: new Date('2025-12-10T22:00:00')
        },
        pricing: {
            tiers: [
                { name: 'Day Pass', price: 150, totalSeats: 1000, availableSeats: 1000, benefits: ['Food tasting coupons'] },
                { name: 'Festival Pass', price: 400, totalSeats: 300, availableSeats: 300, benefits: ['All 3 days access', 'Chef masterclass', 'Recipe book'] }
            ]
        },
        organizer: {
            name: 'Coimbatore Hotel Association',
            contact: { email: 'events@coimbatorehotels.com', phone: '0422-222-1234' }
        },
        tags: ['food', 'festival', 'kongu', 'culinary'],
        featured: false,
        language: 'Tamil'
    },

    // Madurai Events
    {
        title: 'Madurai Meenakshi Temple Festival',
        description: 'Annual celebration at the historic Meenakshi Amman Temple featuring traditional dance, music, and cultural performances.',
        category: 'religious',
        location: {
            district: 'Madurai',
            venue: 'Meenakshi Amman Temple',
            address: 'Madurai Main, Madurai - 625001'
        },
        dateTime: {
            start: new Date('2025-11-25T06:00:00'),
            end: new Date('2025-11-27T22:00:00')
        },
        pricing: {
            tiers: [
                { name: 'General Darshan', price: 0, totalSeats: 10000, availableSeats: 10000, benefits: [] },
                { name: 'Special Darshan', price: 100, totalSeats: 500, availableSeats: 500, benefits: ['Priority access', 'Prasadam'] }
            ]
        },
        organizer: {
            name: 'Arulmigu Meenakshi Sundareshwarar Temple',
            contact: { email: 'info@maduraitemple.org', phone: '0452-234-4360' }
        },
        tags: ['temple', 'festival', 'traditional', 'cultural'],
        featured: true,
        language: 'Tamil'
    },

    // Salem Events
    {
        title: 'Salem Steel City Marathon',
        description: 'Annual marathon event through the industrial city of Salem, promoting fitness and community spirit among residents and visitors.',
        category: 'sports',
        location: {
            district: 'Salem',
            venue: 'Salem Collectorate',
            address: 'Collectorate Campus, Salem - 636001'
        },
        dateTime: {
            start: new Date('2025-12-01T06:00:00'),
            end: new Date('2025-12-01T12:00:00')
        },
        pricing: {
            tiers: [
                { name: '5K Run', price: 300, totalSeats: 1000, availableSeats: 1000, benefits: ['T-shirt', 'Medal', 'Refreshments'] },
                { name: '10K Run', price: 500, totalSeats: 500, availableSeats: 500, benefits: ['T-shirt', 'Medal', 'Sports kit'] },
                { name: 'Full Marathon', price: 800, totalSeats: 200, availableSeats: 200, benefits: ['Premium kit', 'Certificate', 'Cash prizes'] }
            ]
        },
        organizer: {
            name: 'Salem District Athletics Association',
            contact: { email: 'info@salemmarathon.com', phone: '0427-244-1234' }
        },
        tags: ['marathon', 'sports', 'fitness', 'running'],
        featured: false,
        language: 'Tamil'
    },

    // Tiruchirappalli Events
    {
        title: 'Trichy Rock Fort Cultural Night',
        description: 'Cultural extravaganza at the historic Rock Fort featuring classical and folk performances against the backdrop of ancient architecture.',
        category: 'cultural',
        location: {
            district: 'Tiruchirappalli',
            venue: 'Rock Fort Temple Complex',
            address: 'Rock Fort Road, Tiruchirappalli - 620002'
        },
        dateTime: {
            start: new Date('2025-11-30T18:30:00'),
            end: new Date('2025-11-30T22:00:00')
        },
        pricing: {
            tiers: [
                { name: 'Standard', price: 200, totalSeats: 300, availableSeats: 300, benefits: [] },
                { name: 'Premium', price: 500, totalSeats: 100, availableSeats: 100, benefits: ['Best view seats', 'Cultural program booklet'] }
            ]
        },
        organizer: {
            name: 'Tamil Nadu Tourism Development Corporation',
            contact: { email: 'events@ttdc.com', phone: '0431-246-0136' }
        },
        tags: ['cultural', 'heritage', 'classical', 'folk'],
        featured: true,
        language: 'Tamil'
    },

    // Erode Events
    {
        title: 'Erode Textile Innovation Expo',
        description: 'Showcase of latest innovations in textile technology and traditional weaving techniques from the textile hub of Tamil Nadu.',
        category: 'educational',
        location: {
            district: 'Erode',
            venue: 'Erode Trade Centre',
            address: 'Bhavani Road, Erode - 638001'
        },
        dateTime: {
            start: new Date('2025-12-12T09:00:00'),
            end: new Date('2025-12-14T18:00:00')
        },
        pricing: {
            tiers: [
                { name: 'Visitor Pass', price: 50, totalSeats: 2000, availableSeats: 2000, benefits: [] },
                { name: 'Industry Pass', price: 500, totalSeats: 300, availableSeats: 300, benefits: ['Networking sessions', 'Tech talks', 'Lunch'] }
            ]
        },
        organizer: {
            name: 'South India Textile Association',
            contact: { email: 'expo@sitaerode.org', phone: '0424-225-5678' }
        },
        tags: ['textile', 'innovation', 'industry', 'technology'],
        featured: false,
        language: 'Tamil'
    },

    // Thanjavur Events
    {
        title: 'Thanjavur Marathi Drama Festival',
        description: 'Celebration of Thanjavur\'s unique Marathi heritage through traditional drama performances and cultural exhibitions.',
        category: 'theater',
        location: {
            district: 'Thanjavur',
            venue: 'Sangeetha Mahal',
            address: 'Palace Complex, Thanjavur - 613001'
        },
        dateTime: {
            start: new Date('2025-12-05T19:00:00'),
            end: new Date('2025-12-07T21:30:00')
        },
        pricing: {
            tiers: [
                { name: 'General', price: 150, totalSeats: 400, availableSeats: 400, benefits: [] },
                { name: 'Premium', price: 300, totalSeats: 100, availableSeats: 100, benefits: ['Reserved seating', 'Program notes'] }
            ]
        },
        organizer: {
            name: 'Thanjavur Marathi Community',
            contact: { email: 'info@thanjavurmarathi.org', phone: '04362-273-456' }
        },
        tags: ['drama', 'marathi', 'heritage', 'cultural'],
        featured: false,
        language: 'Marathi'
    },

    // Kanyakumari Events
    {
        title: 'Kanyakumari Sunrise Festival',
        description: 'Welcome the new year watching the spectacular sunrise from the southernmost tip of India with cultural performances and local delicacies.',
        category: 'festivals',
        location: {
            district: 'Kanyakumari',
            venue: 'Kanyakumari Beach',
            address: 'Beach Road, Kanyakumari - 629702'
        },
        dateTime: {
            start: new Date('2025-12-31T05:00:00'),
            end: new Date('2025-12-31T08:00:00')
        },
        pricing: {
            tiers: [
                { name: 'Beach Access', price: 100, totalSeats: 5000, availableSeats: 5000, benefits: ['Sunrise viewing', 'Welcome drink'] },
                { name: 'VIP Platform', price: 500, totalSeats: 200, availableSeats: 200, benefits: ['Elevated viewing', 'Breakfast', 'Cultural programs'] }
            ]
        },
        organizer: {
            name: 'Kanyakumari District Tourism',
            contact: { email: 'tourism@kanyakumari.gov.in', phone: '04652-246-276' }
        },
        tags: ['sunrise', 'new year', 'beach', 'cultural'],
        featured: true,
        language: 'Tamil'
    },

    // Vellore Events
    {
        title: 'Vellore Fort Light and Sound Show',
        description: 'Historical narrative brought to life through spectacular light and sound show at the 16th century Vellore Fort.',
        category: 'cultural',
        location: {
            district: 'Vellore',
            venue: 'Vellore Fort',
            address: 'Fort Road, Vellore - 632001'
        },
        dateTime: {
            start: new Date('2025-12-20T19:30:00'),
            end: new Date('2025-12-20T20:45:00')
        },
        pricing: {
            tiers: [
                { name: 'Standard', price: 75, totalSeats: 300, availableSeats: 300, benefits: [] },
                { name: 'Premium', price: 150, totalSeats: 100, availableSeats: 100, benefits: ['Better seating', 'Souvenir'] }
            ]
        },
        organizer: {
            name: 'Archaeological Survey of India',
            contact: { email: 'vellorefort@asi.gov.in', phone: '0416-222-2019' }
        },
        tags: ['fort', 'history', 'light show', 'heritage'],
        featured: false,
        language: 'Tamil'
    },

    // Tiruppur Events
    {
        title: 'Tiruppur Garment Fashion Week',
        description: 'Fashion showcase highlighting the latest trends from India\'s knitwear capital, featuring local and international designers.',
        category: 'cultural',
        location: {
            district: 'Tiruppur',
            venue: 'Tiruppur Export Complex',
            address: 'Avinashi Road, Tiruppur - 641602'
        },
        dateTime: {
            start: new Date('2025-12-18T18:00:00'),
            end: new Date('2025-12-20T22:00:00')
        },
        pricing: {
            tiers: [
                { name: 'Day Pass', price: 300, totalSeats: 500, availableSeats: 500, benefits: [] },
                { name: 'Fashion Pass', price: 800, totalSeats: 200, availableSeats: 200, benefits: ['All shows access', 'Designer meet', 'Gift hamper'] }
            ]
        },
        organizer: {
            name: 'Tiruppur Exporters Association',
            contact: { email: 'fashionweek@tiruppur.org', phone: '0421-244-5566' }
        },
        tags: ['fashion', 'garment', 'design', 'textile'],
        featured: false,
        language: 'Tamil'
    }
];

const seedEvents = async () => {
    try {
        console.log('🌱 Starting Tamil Nadu events seeding...\n');

        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventhub');
        console.log('✅ Connected to MongoDB');

        // Clear existing events
        await Event.deleteMany({});
        console.log('🗑️  Cleared existing events');

        // Insert new events
        const insertedEvents = await Event.insertMany(tamilNaduEvents);
        console.log(`✅ Successfully inserted ${insertedEvents.length} Tamil Nadu events`);

        // Display summary by district
        const districtSummary = {};
        insertedEvents.forEach(event => {
            const district = event.location.district;
            if (!districtSummary[district]) {
                districtSummary[district] = 0;
            }
            districtSummary[district]++;
        });

        console.log('\n📊 Events by District:');
        Object.entries(districtSummary).forEach(([district, count]) => {
            console.log(`   ${district}: ${count} events`);
        });

        console.log('\n🎉 Seeding completed successfully!');
        console.log('💡 You can now access events at: http://localhost:5000/api/events');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
        process.exit(0);
    }
};

// Run seeding if this file is executed directly
if (require.main === module) {
    seedEvents();
}

module.exports = { seedEvents, tamilNaduEvents };

