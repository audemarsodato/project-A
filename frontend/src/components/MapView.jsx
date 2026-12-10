import { useEffect, useRef, useState } from 'react'
import Map from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'

const styles = {
        height: '100dvh',
        width: '100dvw'
}

export default function MapView({ children, userCoordinate, isLocationLoading }) {
        const mapRef = useRef(null)
        const [ mapBearing, setMapBearing ] = useState(0)

        const recenterToUserLocation = () => {
                if (!userCoordinate || !mapRef.current) return

                mapRef.current.flyTo({
                        center: [userCoordinate.longitude, userCoordinate.latitude],
                        duration: 800,
                        zoom: 16
                })
        }

        const resetMapBearing = () => mapRef.current?.resetNorthPitch({duration: 800})

        return (
                <section className="map-view" style={{position: 'relative'}}>
                        <Map
                                initialViewState={{ // CR#2: EDGE CASE, once we get the user's coordinate initially, we zoom to it
                                        latitude: 14.594, 
                                        longitude: 121.032,
                                        zoom: 10
                                }}
                                style={styles}
                                mapStyle='https://tiles.openfreemap.org/styles/liberty'
                                attributionControl={false}
                                ref={mapRef}
                                onRotate={event => setMapBearing(event.viewState.bearing)}
                        >
                                {children}
                        </Map>

                        <div 
                                style={{
                                        position: 'absolute',
                                        bottom: 24,
                                        right: 24,
                                        zIndex: 10,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 8
                                }}
                        >
                                <div className="maplibregl-ctrl maplibregl-ctrl-group">
                                        <button
                                                aria-label="Reset orientation"
                                                title="Reset orientation"
                                                className="maplibregl-ctrl-compass"
                                                onClick={resetMapBearing}
                                        >
                                                <span className="maplibregl-ctrl-icon" aria-hidden='true' style={{
                                                        display: 'block',
                                                        transform: `rotate(${-mapBearing}deg)`
                                                }}/>
                                        </button>
                                </div>

                                <div className="maplibregl-ctrl maplibregl-ctrl-group">
                                        <button
                                                aria-label='Find my location'
                                                title='Find my location'
                                                className={`maplibregl-ctrl-geolocate ${isLocationLoading ? 'maplibregl-ctrl-geolocate-waiting' : userCoordinate ? 'maplibregl-ctrl-geolocate-active' : ''}`} // maplibregl-ctrl-geolocate-waiting
                                                // disabled={!userCoordinate}
                                                onClick={recenterToUserLocation}
                                        >
                                                <span className="maplibregl-ctrl-icon" aria-hidden='true'/>
                                        </button>
                                </div>
                        </div>
                </section>
        )
}