package com.example.grama_wastetracker

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style
import org.maplibre.android.style.layers.Property
import org.maplibre.android.style.layers.PropertyFactory.*
import org.maplibre.android.style.layers.SymbolLayer
import org.maplibre.android.style.sources.GeoJsonSource
import org.maplibre.geojson.Feature
import org.maplibre.geojson.FeatureCollection
import org.maplibre.geojson.Point

const val OPENFREEMAP_LIBERTY_STYLE = "https://tiles.openfreemap.org/styles/liberty"

private const val TRACTOR_ICON_ID = "tractor-pin-icon"
private const val BLACKSPOT_ICON_ID = "blackspot-pin-icon"
private const val TRACTOR_SOURCE_ID = "tractor-source"
private const val BLACKSPOT_SOURCE_ID = "blackspot-source"
private const val TRACTOR_LAYER_ID = "tractor-layer"
private const val BLACKSPOT_LAYER_ID = "blackspot-layer"

data class MapPinData(
    val lat: Double,
    val lng: Double,
    val title: String,
    val snippet: String = "",
    val isTractor: Boolean = false
)

@Composable
fun OpenFreeMapView(
    centerLat: Double,
    centerLng: Double,
    zoom: Double,
    pins: List<MapPinData>,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    remember(context) {
        MapLibre.getInstance(context.applicationContext)
    }

    var mapLibreMap by remember { mutableStateOf<MapLibreMap?>(null) }
    var loadedStyle by remember { mutableStateOf<Style?>(null) }
    var selectedPin by remember { mutableStateOf<MapPinData?>(null) }

    val mapView = remember {
        MapView(context).apply {
            onCreate(null)
        }
    }

    DisposableEffect(lifecycleOwner, mapView) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> mapView.onStart()
                Lifecycle.Event.ON_RESUME -> mapView.onResume()
                Lifecycle.Event.ON_PAUSE -> mapView.onPause()
                Lifecycle.Event.ON_STOP -> mapView.onStop()
                Lifecycle.Event.ON_DESTROY -> mapView.onDestroy()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            mapView.onPause()
            mapView.onStop()
            mapView.onDestroy()
        }
    }

    LaunchedEffect(mapView) {
        mapView.getMapAsync { map ->
            mapLibreMap = map
            map.cameraPosition = CameraPosition.Builder()
                .target(LatLng(centerLat, centerLng))
                .zoom(zoom)
                .build()

            map.setStyle(OPENFREEMAP_LIBERTY_STYLE) { style ->
                style.addImage(TRACTOR_ICON_ID, createPinBitmap(0xFF2E7D32.toInt()))
                style.addImage(BLACKSPOT_ICON_ID, createPinBitmap(0xFFD32F2F.toInt()))

                style.addSource(GeoJsonSource(BLACKSPOT_SOURCE_ID, FeatureCollection.fromFeatures(emptyList())))
                style.addSource(GeoJsonSource(TRACTOR_SOURCE_ID, FeatureCollection.fromFeatures(emptyList())))

                style.addLayer(
                    SymbolLayer(BLACKSPOT_LAYER_ID, BLACKSPOT_SOURCE_ID).withProperties(
                        iconImage(BLACKSPOT_ICON_ID),
                        iconAllowOverlap(true),
                        iconIgnorePlacement(true),
                        iconAnchor(Property.ICON_ANCHOR_BOTTOM)
                    )
                )
                style.addLayer(
                    SymbolLayer(TRACTOR_LAYER_ID, TRACTOR_SOURCE_ID).withProperties(
                        iconImage(TRACTOR_ICON_ID),
                        iconAllowOverlap(true),
                        iconIgnorePlacement(true),
                        iconAnchor(Property.ICON_ANCHOR_BOTTOM)
                    )
                )

                loadedStyle = style
            }

            map.addOnMapClickListener { latLng ->
                val screenPoint = map.projection.toScreenLocation(latLng)
                val features = map.queryRenderedFeatures(screenPoint, TRACTOR_LAYER_ID, BLACKSPOT_LAYER_ID)
                val hit = features.firstOrNull()
                if (hit != null) {
                    val title = hit.getStringProperty("title") ?: ""
                    val snippet = hit.getStringProperty("snippet") ?: ""
                    val isTractor = hit.getBooleanProperty("isTractor") ?: false
                    selectedPin = MapPinData(latLng.latitude, latLng.longitude, title, snippet, isTractor)
                } else {
                    selectedPin = null
                }
                true
            }
        }
    }

    LaunchedEffect(loadedStyle, pins) {
        val style = loadedStyle ?: return@LaunchedEffect
        val tractorFeatures = pins.filter { it.isTractor }.map { it.toFeature() }
        val blackspotFeatures = pins.filter { !it.isTractor }.map { it.toFeature() }

        style.getSourceAs<GeoJsonSource>(TRACTOR_SOURCE_ID)
            ?.setGeoJson(FeatureCollection.fromFeatures(tractorFeatures))
        style.getSourceAs<GeoJsonSource>(BLACKSPOT_SOURCE_ID)
            ?.setGeoJson(FeatureCollection.fromFeatures(blackspotFeatures))
    }

    LaunchedEffect(mapLibreMap, centerLat, centerLng, zoom) {
        mapLibreMap?.animateCamera(
            CameraUpdateFactory.newCameraPosition(
                CameraPosition.Builder()
                    .target(LatLng(centerLat, centerLng))
                    .zoom(zoom)
                    .build()
            )
        )
    }

    Box(modifier = modifier) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { mapView }
        )

        selectedPin?.let { pin ->
            Card(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(horizontal = 16.dp, vertical = 72.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 6.dp)
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text(
                        text = pin.title,
                        fontSize = 15.sp,
                        color = if (pin.isTractor) Color(0xFF2E7D32) else Color(0xFFD32F2F)
                    )
                    if (pin.snippet.isNotBlank()) {
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = pin.snippet,
                            fontSize = 13.sp,
                            color = Color.DarkGray
                        )
                    }
                }
            }
        }
    }
}

private fun MapPinData.toFeature(): Feature {
    return Feature.fromGeometry(Point.fromLngLat(lng, lat)).apply {
        addStringProperty("title", title)
        addStringProperty("snippet", snippet)
        addBooleanProperty("isTractor", isTractor)
    }
}

private fun createPinBitmap(fillColor: Int): Bitmap {
    val width = 84
    val height = 108
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)

    val cx = width / 2f
    val r = 34f
    val cy = r + 6f

    val path = Path().apply {
        addCircle(cx, cy, r, Path.Direction.CW)
        moveTo(cx - r * 0.72f, cy + r * 0.65f)
        lineTo(cx, height - 4f)
        lineTo(cx + r * 0.72f, cy + r * 0.65f)
        close()
    }

    val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = android.graphics.Color.WHITE
        style = Paint.Style.STROKE
        strokeWidth = 6f
    }
    val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = fillColor
        style = Paint.Style.FILL
    }
    val innerDotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = android.graphics.Color.WHITE
        style = Paint.Style.FILL
    }

    canvas.drawPath(path, strokePaint)
    canvas.drawPath(path, fillPaint)
    canvas.drawCircle(cx, cy, 13f, innerDotPaint)

    return bitmap
}
