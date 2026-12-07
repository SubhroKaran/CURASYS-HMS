// import express from 'express';
// import mongoose from 'mongoose';
// // import cors from 'cors';
// import dotenv from 'dotenv';
// import authRoutes from './routes/authRoutes.js';
// import seedAdmin from './utils/seedAdmin.js'; // check path matches your folder!





// dotenv.config();

// const app = express();

// app.use(express.json());

// app.use('/api/auth', authRoutes);

// app.get('/', (req, res) => {
//   res.send("Jarvis is running");
// });




// mongoose.connect(process.env.MONGO_URI)
// .then(()=>{
//     console.log("MongoDB connected!");
//     app.listen(process.env.PORT, () => {
//             console.log(`Server is listening on port 3000`);
// });
// })
// .catch((err)=>{
//     console.log("MongoDB failed to connect",err);
// });


// const PORT = process.env.PORT || 3000;

// mongoose.connect(process.env.MONGO_URI)
//     .then(async () => {
//         console.log('MongoDB connected!');
//         await seedAdmin(); // <--- Make sure this line is here!
//         app.listen(PORT, () => {
//             console.log(`Server is listening on port ${PORT}`);
//         });
//     })


import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import seedAdmin from './utils/seedAdmin.js';
import staffRoutes from './routes/staffRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => {
  res.send('Jarvis is running');
});

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected!');
    await seedAdmin();
    app.listen(PORT, () => {
      console.log(`Server is listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log('MongoDB failed to connect', err);
  });
