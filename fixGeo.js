const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const axios = require("axios");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function fixGeo() {
  await mongoose.connect(MONGO_URL);

  const listings = await Listing.find({});

  for (let listing of listings) {
    try {
      const location = listing.location;

      const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: {
            q: location,
            format: "json",
            limit: 1
          },
          headers: {
            "User-Agent": "wanderlust-app"
          }
        }
      );

      const data = response.data;

      if (data && data.length > 0) {
        listing.geometry = {
          type: "Point",
          coordinates: [
            parseFloat(data[0].lon),
            parseFloat(data[0].lat)
          ]
        };

        await listing.save();
        console.log(`✅ Updated: ${listing.title}`);
      } else {
        console.log(`❌ No location found: ${listing.title}`);
      }

    } catch (err) {
      console.log(`⚠️ Error for ${listing.title}`, err.message);
    }
  }

  mongoose.connection.close();
  console.log("🔥 ALL LISTINGS FIXED!");
}

fixGeo();