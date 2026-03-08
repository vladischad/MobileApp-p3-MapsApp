import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  Platform,
  SafeAreaView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";

const USERNAME = "vladischad";

const LOAD_URL = `https://mec402.boisestate.edu/csclasses/cs402/codesnips/loadjson.php?user=${USERNAME}`;
const SAVE_URL = `https://mec402.boisestate.edu/csclasses/cs402/codesnips/savejson.php?user=${USERNAME}`;

function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function App() {
  const mapRef = useRef(null);
  const { width, height } = useWindowDimensions();

  const [address, setAddress] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const topPad = Platform.OS === "android" ? StatusBar.currentHeight : 0;

  const isLandscape = width > height;

  const [region, setRegion] = useState({
    latitude: 43.615,
    longitude: -116.2023,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
  });

  useEffect(() => {
    loadLocations();
  }, []);

  async function loadLocations() {
    try {
      setLoading(true);
      const res = await fetch(LOAD_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      let parsed = [];
      if (Array.isArray(json)) {
        parsed = json.map((item, index) => ({
          id: item.id ? String(item.id) : makeId(),
          name: item.name || item.title || `Location ${index + 1}`,
          latitude: Number(item.latitude),
          longitude: Number(item.longitude),
        })).filter(
          (item) =>
            !Number.isNaN(item.latitude) && !Number.isNaN(item.longitude)
        );
      }

      setLocations(parsed);

      if (parsed.length > 0) {
        focusLocation(parsed[0]);
      }
    } catch (err) {
      Alert.alert("Load failed", String(err.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function saveLocations() {
    try {
      const payload = locations.map((loc) => ({
        id: loc.id,
        name: loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
      }));

      const res = await fetch(SAVE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      Alert.alert("Saved", "Locations were saved successfully.");
    } catch (err) {
      Alert.alert("Save failed", String(err.message || err));
    }
  }

  function focusLocation(location) {
    setSelectedId(location.id);

    const newRegion = {
      latitude: location.latitude,
      longitude: location.longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };

    setRegion(newRegion);

    if (mapRef.current) {
      mapRef.current.animateToRegion(newRegion, 1000);
    }
  }

  async function addAddressLocation() {
    const trimmed = address.trim();
    if (!trimmed) return;

    try {
      const results = await Location.geocodeAsync(trimmed);
      if (!results.length) {
        Alert.alert("Not found", "Could not geocode that address.");
        return;
      }

      const first = results[0];
      const newLocation = {
        id: makeId(),
        name: trimmed,
        latitude: first.latitude,
        longitude: first.longitude,
      };

      setLocations((prev) => [...prev, newLocation]);
      setAddress("");
      focusLocation(newLocation);
    } catch (err) {
      Alert.alert("Geocoding failed", String(err.message || err));
    }
  }

  async function addCurrentLocation() {
    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required.");
        return;
      }

      const current = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = current.coords;

      const newLocation = {
        id: makeId(),
        name: "Current Location",
        latitude,
        longitude,
      };

      setLocations((prev) => [...prev, newLocation]);
      focusLocation(newLocation);
    } catch (err) {
      Alert.alert("GPS failed", String(err.message || err));
    }
  }

  function deleteSelected() {
    if (!selectedId) {
      Alert.alert("No selection", "Select a location first.");
      return;
    }

    setLocations((prev) => prev.filter((loc) => loc.id !== selectedId));
    setSelectedId(null);
  }

  const mapHeight = isLandscape ? height * 0.55 : height * 0.4;
  const listHeight = isLandscape ? height * 0.25 : height * 0.3;

  return (
    <SafeAreaView style={{ flex: 1, paddingTop: topPad }}>
      <View style={{ flex: 1, padding: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 10 }}>
          Assignment 3: Working With Maps
        </Text>

        <MapView
          ref={mapRef}
          style={{ width: "100%", height: mapHeight, borderRadius: 12 }}
          region={region}
          onRegionChangeComplete={setRegion}
        >
          {locations.map((loc) => (
            <Marker
              key={loc.id}
              coordinate={{
                latitude: loc.latitude,
                longitude: loc.longitude,
              }}
              title={loc.name}
              onPress={() => focusLocation(loc)}
            />
          ))}
        </MapView>

        <View style={{ marginTop: 10, gap: 8 }}>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Enter address or place name"
            style={{
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          />

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Button title="Add Address" onPress={addAddressLocation} />
            <Button title="Add GPS" onPress={addCurrentLocation} />
            <Button title="Delete" onPress={deleteSelected} />
            <Button title="Load" onPress={loadLocations} />
            <Button title="Save" onPress={saveLocations} />
          </View>
        </View>

        <Text style={{ marginTop: 12, marginBottom: 6, fontWeight: "600" }}>
          Saved Locations
        </Text>

        <FlatList
          data={locations}
          keyExtractor={(item) => item.id}
          style={{ height: listHeight }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => focusLocation(item)}
              style={{
                padding: 12,
                borderWidth: 1,
                borderColor: selectedId === item.id ? "#333" : "#ccc",
                backgroundColor: selectedId === item.id ? "#e9e9e9" : "#fff",
                borderRadius: 10,
                marginBottom: 8,
              }}
            >
              <Text style={{ fontWeight: "600" }}>{item.name}</Text>
              <Text>
                {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
              </Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            !loading ? <Text>No saved locations yet.</Text> : null
          }
        />
      </View>
    </SafeAreaView>
  );
}