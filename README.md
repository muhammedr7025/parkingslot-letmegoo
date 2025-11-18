# Let Me Go - Premium Parking Finder & Lister

A modern Next.js web application for finding and listing parking spaces. Users can browse nearby parking slots or list their own spaces to earn money.

## Features

### Public Features
- **Parking Finder**: Search for nearby parking spaces with advanced filters
- **Real-time Availability**: View occupancy percentage and availability
- **Map Integration**: Get directions to parking locations via Google Maps
- **Smart Filters**: Filter by radius, vehicle type, pricing model, and availability
- **Responsive Design**: Fully mobile-optimized interface

### User Features (Authenticated)
- **User Authentication**: Email/password and Google sign-in via Firebase
- **Dashboard**: Monitor parking slot statistics and recent activity
- **Create Parking Slots**: List new parking spaces with detailed information
- **Manage Slots**: Edit, view, and delete parking slot listings
- **Pricing Management**: Configure hourly, flat-rate, or free pricing models
- **Capacity Management**: Set capacity for cars, bikes, and trucks

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Styling**: Tailwind CSS v4 with custom theme
- **Components**: shadcn/ui + Radix UI
- **Font**: Familjen Grotesk (custom)

## Color Scheme

- **Primary**: #31C5F4 (Cyan)
- **Background**: #FFFFFF (White)
- **Success**: #0BB908 (Dark Green)
- **Error**: #FF6366 (Dark Red)
- **Warning**: #B57F00 (Dark Yellow)

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Firebase project with Authentication and Firestore enabled

### 1. Clone or Download the Project
\`\`\`bash
npm install
# or
yarn install
\`\`\`

### 2. Configure Firebase
1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Authentication (Email/Password and Google Sign-in)
3. Create a Firestore database
4. Get your Firebase config from Project Settings

### 3. Set Environment Variables
Copy `.env.example` to `.env.local` and fill in your Firebase credentials:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit `.env.local`:
\`\`\`
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
\`\`\`

### 4. Run Development Server
\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Configure Firestore (Optional)
The app uses these Firestore collections:
- `users/{userId}` - User profiles
- `parking_slots/{slotId}` - Parking slot listings

Row Level Security (RLS) rules can be configured in Firestore console.

## Database Schema

### Users Collection
\`\`\`
users/{userId}
  - name: string
  - email: string
  - createdAt: timestamp
\`\`\`

### Parking Slots Collection
\`\`\`
parking_slots/{slotId}
  - name: string
  - description: string
  - location: string
  - latitude: number
  - longitude: number
  - ownerId: string (user.uid)
  - capacity: { car, bike, truck }
  - availability: { car, bike, truck }
  - pricing_model: "free" | "hourly" | "flat"
  - pricing: { base, incremental }
  - visibility: "public" | "private"
  - isActive: boolean
  - occupancy_percentage: number
  - createdAt: timestamp
  - updatedAt: timestamp
\`\`\`

## API Integration

### External APIs Used
- **Parking API**: `https://dev-api.letmegoo.com/api/parking/public/nearby`
  - Fetches nearby parking slots
  - Parameters: latitude, longitude, radius_km, limit
- **Google Maps**: For directions functionality

## Project Structure

\`\`\`
app/
├── page.tsx                 # Home/Public parking finder
├── layout.tsx              # Root layout with theme
├── auth/
│   ├── login/page.tsx      # Login page
│   ├── register/page.tsx   # Registration page
│   └── layout.tsx          # Auth layout
└── dashboard/
    ├── page.tsx            # Dashboard home
    ├── layout.tsx          # Dashboard layout with sidebar
    └── slots/
        ├── page.tsx        # My parking slots list
        ├── create/page.tsx # Create new slot
        └── [id]/edit/page.tsx # Edit slot

components/
├── header.tsx              # Global header
├── footer.tsx              # Global footer
├── parking-finder.tsx      # Parking search component
└── ui/                     # shadcn/ui components

lib/
├── firebase.ts             # Firebase initialization
├── firebase-client.ts      # Client-side Firebase singleton
├── api-client.ts          # API helper functions
└── auth-context.tsx       # Auth context provider

styles/
└── globals.css            # Global styles + theme
\`\`\`

## Deployment

### Deploy to Vercel (Recommended)
1. Push your code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

\`\`\`bash
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY
# ... repeat for all environment variables
vercel deploy
\`\`\`

### Manual Deployment
\`\`\`bash
npm run build
npm run start
\`\`\`

## Key Features Implementation

### Authentication Flow
1. Users register/login via Firebase
2. User profile stored in Firestore
3. JWT token stored securely
4. Protected routes via middleware and server components

### Parking Finder
1. Searches external API for nearby parking
2. Filters and sorts results
3. Displays on interactive cards
4. Shows directions via Google Maps

### Dashboard
1. Protected route requiring authentication
2. Displays user's parking slot statistics
3. CRUD operations for parking slots
4. Real-time updates from Firestore

## Future Enhancements

- [ ] Map visualization with Leaflet/Mapbox
- [ ] Booking system with payment integration
- [ ] Reviews and ratings system
- [ ] Photo uploads for parking spaces
- [ ] Email notifications
- [ ] Advanced analytics for parking owners
- [ ] Mobile app (React Native)

## Support

For issues or questions, please refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

This project is provided as-is for educational and commercial purposes.
