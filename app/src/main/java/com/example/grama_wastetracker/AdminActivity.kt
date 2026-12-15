package com.example.grama_wastetracker

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import com.google.firebase.FirebaseApp
import com.google.firebase.database.*

data class Blackspot(
    val lat: Double = 0.0,
    val lng: Double = 0.0,
    val description: String = ""
)

object LocalWasteStore {
    var tractorLat by mutableDoubleStateOf(12.9716)
    var tractorLng by mutableDoubleStateOf(77.5946)
    var tractorStatus by mutableStateOf("active")
    val blackspots = mutableStateListOf<Blackspot>()
}

@Composable
fun AdminScreen(language: String) {
    val context = LocalContext.current
    val firebaseAvailable = remember(context) { FirebaseApp.getApps(context).isNotEmpty() }
    var firebaseBlackspots by remember { mutableStateOf(listOf<Blackspot>()) }
    var firebaseTractorLat by remember { mutableStateOf(12.9716) }
    var firebaseTractorLng by remember { mutableStateOf(77.5946) }

    // Fetch blackspots from Firebase when configured
    LaunchedEffect(firebaseAvailable) {
        if (!firebaseAvailable) return@LaunchedEffect
        val db = FirebaseDatabase.getInstance()

        // Listen to blackspots
        db.getReference("blackspots")
            .addValueEventListener(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    val list = mutableListOf<Blackspot>()
                    for (child in snapshot.children) {
                        val lat = child.child("lat").getValue(Double::class.java) ?: 0.0
                        val lng = child.child("lng").getValue(Double::class.java) ?: 0.0
                        val desc = child.child("description").getValue(String::class.java) ?: ""
                        list.add(Blackspot(lat, lng, desc))
                    }
                    firebaseBlackspots = list
                }
                override fun onCancelled(error: DatabaseError) {}
            })

        // Listen to tractor
        db.getReference("tractor")
            .addValueEventListener(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    firebaseTractorLat = snapshot.child("lat")
                        .getValue(Double::class.java) ?: 12.9716
                    firebaseTractorLng = snapshot.child("lng")
                        .getValue(Double::class.java) ?: 77.5946
                }
                override fun onCancelled(error: DatabaseError) {}
            })
    }

    val blackspots = if (firebaseAvailable) firebaseBlackspots else LocalWasteStore.blackspots
    val tractorLat = if (firebaseAvailable) firebaseTractorLat else LocalWasteStore.tractorLat
    val tractorLng = if (firebaseAvailable) firebaseTractorLng else LocalWasteStore.tractorLng

    val pins = buildList {
        add(
            MapPinData(
                lat = tractorLat,
                lng = tractorLng,
                title = "Kachara Gaadi",
                snippet = "Live Tractor Location",
                isTractor = true
            )
        )
        blackspots.forEach { spot ->
            add(
                MapPinData(
                    lat = spot.lat,
                    lng = spot.lng,
                    title = if (language == "en") "Blackspot" else "ಕಪ್ಪು ಚುಕ್ಕೆ",
                    snippet = spot.description,
                    isTractor = false
                )
            )
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        OpenFreeMapView(
            centerLat = 12.9716,
            centerLng = 77.5946,
            zoom = 13.0,
            pins = pins,
            modifier = Modifier.fillMaxSize()
        )

        // Stats card at top
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
                .align(Alignment.TopCenter),
            colors = CardDefaults.cardColors(
                containerColor = Color(0xFF1565C0)
            )
        ) {
            Row(
                modifier = Modifier
                    .padding(16.dp)
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    if (language == "en") "Admin Panel" else "ಆಡಳಿತ ಫಲಕ",
                    color = Color.White,
                    fontSize = 16.sp
                )
                Text(
                    "${blackspots.size} " +
                            if (language == "en") "Reports" else "ವರದಿಗಳು",
                    color = Color.Yellow,
                    fontSize = 16.sp
                )
            }
        }

        // Legend at bottom
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
                .align(Alignment.BottomCenter),
            colors = CardDefaults.cardColors(
                containerColor = Color.White
            )
        ) {
            Row(
                modifier = Modifier
                    .padding(12.dp)
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                Text("🟢 " + if (language == "en") "Tractor" else "ಟ್ರ್ಯಾಕ್ಟರ್")
                Text("🔴 " + if (language == "en") "Blackspot" else "ಕಪ್ಪು ಚುಕ್ಕೆ")
            }
        }
    }
}