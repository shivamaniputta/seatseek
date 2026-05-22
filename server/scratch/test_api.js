require('dotenv').config();
const railwayService = require('../services/railwayService');

async function testRoute() {
  try {
    const route = await railwayService.getTrainRouteData('12343');
    console.log(`Successfully scraped route for 12343! Station count: ${route?.length || 0}`);
    if (route && route.length > 0) {
      console.log("First stop:", route[0]);
      console.log("Middle stop:", route[Math.floor(route.length / 2)]);
      console.log("Last stop:", route[route.length - 1]);
    }
  } catch (err) {
    console.error(err);
  }
}

testRoute();
