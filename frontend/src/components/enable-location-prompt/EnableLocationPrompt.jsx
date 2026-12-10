import './EnableLocationPrompt.css'

export default function EnableLocationPrompt() {
       
        return (
                <section className="enable-location-prompt">
                        <h2 className="enable-location-prompt__title">Enable Location</h2>
                        <p className="enable-location-prompt__guide">{`Turn on device location > Tap More (⋮) at the top right > Settings > Advanced > Site settings > Set Location to allow or Sites can ask for your location`}</p>
                </section>
        )
}