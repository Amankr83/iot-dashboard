# IoT Smart Meter Monitoring Dashboard

A comprehensive, real-time IoT Smart Meter Monitoring Dashboard built with React, TypeScript, and Tailwind CSS.

![Dashboard Preview](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=2070)

## 🚀 Features

- **Real-time Monitoring**: Live data visualization for Electricity, Water, Gas, and Temperature meters.
- **Interactive Dashboard**: Drag-and-drop widgets, real-time charts, and status indicators.
- **Meter Management**: Full CRUD capabilities for managing IoT devices.
- **Advanced Analytics**: Historical trend analysis with exportable reports.
- **Smart Alerts**: Real-time alert system for threshold violations.
- **Multi-modal Auth**: Support for Email/Password and QR Code login.
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop.
- **Dark Mode**: Built-in dark/light theme toggle.

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion, Lucide React
- **Charts**: Recharts
- **State Management**: React Context API
- **Backend Integration**: Supabase (Ready)

## 📦 Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/iot-dashboard.git
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Supabase Setup (Optional)
The application runs in **Mock Mode** by default. To enable real backend features:

1. Create a Supabase project.
2. Run the SQL schema provided in `src/lib/supabase/schema.sql`.
3. Deploy the Edge Function in `src/lib/supabase/functions/ingest-meter-data`.
4. Create a `.env` file:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

## 📱 Mobile Support
The dashboard is fully responsive. Access it on your phone to see the mobile-optimized layout and navigation.

## 🧪 Testing
Run the test suite:
```bash
npm run test
```

## 📄 License
MIT License - see [LICENSE](LICENSE) for details.
