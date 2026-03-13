import './App.css'
import { useEffect, useState } from "react";

// helper function to get details for a hospital
function loadHospital(id, setSelectedHospital) {
	fetch(`/api/hospitals/${id}`)
		// fetch the flask api and convert to a json
		.then(res => res.json())
		// save the result as the new state value
		.then(data => setSelectedHospital(data));
}

// defines the detailView react component
function DetailView({ hospital, goBack }) {
	// returns us to previous state, when state was null
	return (
		<div>
		<button onClick={goBack}>Back</button>
		<h2>{hospital.facility_name}</h2>
		<p>{hospital.address}</p>
		<p>{hospital.citytown}, {hospital.state}</p>
		<p>Phone: {hospital.telephone_number}</p>
		<p>Rating: {hospital.hospital_overall_rating}</p>
		</div>
  );
}

// this is the main app that displays as a default
function App() {
	// these are the states we want to track
	// initial value is an empty list
	const [states, setStates] = useState([]);
	// think of this as a placeholder to hold the selected value
	// initial value is an empty string because these states already exist in a list
	const [selectedState, setSelectedState] = useState("");
	// initial value is an empty list
	const [hospitals, setHospitals] = useState([]);
	// same with this one
	// initial value is NULL because the object doesn't exist yet
	const [selectedHospital, setSelectedHospital] = useState(null);

	// runs when we first load the app b/c of empty dependency array, displays all states
	useEffect(() => {
		fetch("/api/states")
			.then(res => res.json())
			.then(data => setStates(data));
	}, []);

	// if the selected hospital is not null, show the detail view via helper function above
	return (
		<div>
		<h1>Hospital Explorer</h1>
		
		{selectedHospital ? (
			<DetailView hospital={selectedHospital} goBack={() => setSelectedHospital(null)} />
		) : (
			// otherwise, show the search view, passes state as parameters to lower function
			<SearchView
			states={states}
			selectedState={selectedState}
			setSelectedState={setSelectedState}
			hospitals={hospitals}
			setHospitals={setHospitals}
			setSelectedHospital={setSelectedHospital}
			/>
		)}
		</div>
	);
}

export default App;

// receives state from app rather than have its own, better way to design (state up)
function SearchView({ states, selectedState, setSelectedState, hospitals, setHospitals, setSelectedHospital }) {

	function handleStateChange(e) {
		const state = e.target.value;
		setSelectedState(state);

		fetch(`/api/hospitals?state=${state}`)
			.then(res => res.json())
			.then(data => setHospitals(data));
	}

	return (
		<div>
		<h2>Select a State</h2>
		<select value={selectedState} onChange={handleStateChange}>
		<option value="">Choose a state</option>
		// filters for state
		{states.map(state => (
			<option key={state} value={state}>{state}</option>
		))}

		</select>
		<h2>Hospitals</h2>

		<ul>
        {hospitals.map(h => (
          <li key={h.facility_id} onClick={() => loadHospital(h.facility_id, setSelectedHospital)}>
            {h.facility_name} — {h.citytown}
          </li>
        ))}
      </ul>

    </div>
  );
}
