# TODO - Fix Hotel Display using LocationContext

## Task
Update LocationContext to properly store destination data for real-time hotel fetching.

## Steps:
- [x] 1. Update LocationContext.jsx - Add destination details (cityCode, dates, travelers)
- [x] 2. Update CreateTrip.jsx - Set destination info in context when form is submitted
- [x] 3. Update TripDetails.jsx - Use LocationContext for hotels instead of tripData

## Files Edited:
- client/src/context/LocationContext.jsx - Added destinationData state and updateDestinationData function
- client/src/PlanTrip/CreateTrip.jsx - Added updateDestinationData call in handleSubmit
- client/src/PlanTrip/TripDetails.jsx - Using destinationData from LocationContext for hotel fetching
