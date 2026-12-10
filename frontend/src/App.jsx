import { useEffect, useRef, useState } from "react"
import { Marker } from "react-map-gl/maplibre"

import MapView from "./components/MapView"
import EnableLocationPrompt from "./components/enable-location-prompt/EnableLocationPrompt"

export default function App() {
        const [ locationPermission, setLocationPermission ] = useState('denied')
        const [ userCoordinate, setUserCoordinate ] = useState(null)
        const [ isLocationLoading, setIsLocationLoading ] = useState(false)

        const getUserCoordinate = () => {
                if (!navigator.geolocation) {
                        console.error('Browser does not support geolocation')
                        return
                }

                // if (locationPermission === 'denied') return
                // Use this function to initially ask location and trigger location pemrission once

                navigator.geolocation.getCurrentPosition(
                        (position) => {
                                const { latitude, longitude } = position.coords
                                setUserCoordinate({latitude, longitude})
                        },
                        (error) => console.error(error.message),
                        {
                                enableHighAccuracy: true,
                                maximumAge: 0,
                                timeout: 5000
                        }
                )
        }

        const checkLocationPermission = async () => {
                if (!navigator.permissions) {
                        console.error('Browser does not support permissions')
                        return
                }

                try {
                        const permissionStatus = await navigator.permissions.query({name: 'geolocation'}) // returns a live permission status obj that is connected to the browser permission system

                        permissionStatus.onchange = () => { // listend to the real time connection
                                setLocationPermission(permissionStatus.state)
                        }

                        setLocationPermission(permissionStatus.state)
                }
                catch (error) {
                       console.error('Permission geolocation query failed:', error)
                }
        }

        useEffect(() => {
                getUserCoordinate()
                checkLocationPermission()
        }, [])

        useEffect(() => {
                if (!navigator.geolocation) {
                        console.error('Browser does not support geolocation')
                        return
                }

                if (locationPermission === 'denied') {
                        console.warn('Location permission not granted')
                        // CR#3: Why not get user coord here that triggers the location permission everytime it detects denied?
                        // putting it here means that it always asks and tries to get the users location when it sees it's denied
                        setUserCoordinate(null)
                        return
                }

                setIsLocationLoading(true)
                const watchId = navigator.geolocation.watchPosition(
                        (position) => {
                                const { latitude, longitude } = position.coords
                                setUserCoordinate({latitude, longitude})
                                setIsLocationLoading(false)
                        },
                        (error) => {
                                console.error('Geolocation watch position error:', error)
                                setUserCoordinate(null)
                                setIsLocationLoading(false)
                        },
                        {
                                enableHighAccuracy: true,
                                maximumAge: 0,
                                timeout: 5000
                        }
                )

                return () => {
                        setUserCoordinate(null) // clears the user coordinate when it re runs; location permission changes, granted to denied
                        navigator.geolocation.clearWatch(watchId)
                }
        }, [locationPermission])

        return (
                <main className="app">
                        <MapView userCoordinate={userCoordinate} isLocationLoading={isLocationLoading}>
                                {userCoordinate &&
                                        <Marker latitude={userCoordinate.latitude} longitude={userCoordinate.longitude}>
                                                <div className='maplibregl-user-location-dot' />
                                        </Marker>
                                }
                        </MapView>

                        {!userCoordinate &&
                                <EnableLocationPrompt />
                        }
                </main>
        )
}