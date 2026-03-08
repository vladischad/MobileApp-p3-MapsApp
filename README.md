# CS 402 – Assignment 3: Working With Maps
* Author: Vlad Maliutin
* Class: CS402
* Semester: Spring 2026

## Overview
This project builds on the previous assignments by creating a **mobile map application** using React Native and Expo. The goal of this assignment was to create an interactive map that can display location markers, maintain a list of saved locations, and load or save location data from a remote server.

The app allows users to add new locations by typing an address, by using the device’s current GPS location, or by loading previously saved locations from a remote database. All saved locations appear as markers on the map and are also displayed in a scrollable list.

The app was developed on **Windows using VS Code** and tested on a physical Android device using **Expo Go**.

---

## Features

### Basic Map App
- Displays a **MapView** showing a map centered on a default region.
- The map automatically adjusts when the device orientation changes (portrait or landscape).
- Each saved location appears as a **marker** on the map.

### Location List
- A scrollable list of saved locations appears below the map.
- Each list item shows the location name and coordinates.
- Selecting a location from the list will **center and zoom the map** to that marker.

### Add and Delete Locations
- Users can add new locations by entering an address in the text input field.
- The app uses **geocoding** to convert the address into latitude and longitude coordinates.
- Locations can be deleted by selecting a list entry and pressing the **Delete** button.

### Add Current GPS Location
- The app can retrieve the device’s **current GPS position**.
- Pressing the **Add GPS** button adds the current location to the list and places a marker on the map.

### Load and Save Data from a Remote URL
- The app loads saved locations from a remote server when it starts.
- The **Load** button retrieves location data from the remote database.
- The **Save** button sends the current list of locations back to the server.

Remote endpoints used:

Each user stores their own set of location data using their username parameter.

---

## Development Notes

The map functionality was implemented using the **react-native-maps** library, which allows markers and map interactions inside a React Native application.

The **expo-location** library was used to handle device location services and geocoding. This allowed the app to convert typed addresses into geographic coordinates and also retrieve the device’s current GPS location.

To support device rotation, the layout dynamically adjusts using `useWindowDimensions()` so the map and location list resize correctly when the screen orientation changes.

The list of saved locations is displayed using a **FlatList**, which keeps the interface efficient and easy to scroll even with multiple markers.

---

## Technologies Used
- React Native
- Expo
- Expo Go
- react-native-maps
- expo-location
- JavaScript
- fetch API for remote data

---

## How to Run the App

1. Install dependencies:
    ```bash
    npm install
    npx expo install react-native-maps expo-location
    ```

2. Start the development server:
    ```bash
    npx expo start
    ```

3. Scan the QR code using **Expo Go** on your phone.

⚠️ The MapView component only works correctly on a **physical device**, not the web version.

---

## Notes
- Location permission must be granted for the GPS feature to work.
- Device rotation automatically rearranges the layout of the map and list.

#### P.S: App was tested on Android; AI was used for styles and icons generation