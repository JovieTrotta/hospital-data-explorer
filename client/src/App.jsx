import './App.css'
import { useEffect, useState } from "react";

function loadHospital(id, setSelectedHospital) {
	fetch(`/api/hospitals/${id}`)
		.then(res => res.json())
		.then(data => setSelectedHospital(data));
}

function DetailView({ hospital, goBack }) {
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

function App() {
	const [states, setStates] = useState([]);
	const [selectedState, setSelectedState] = useState("");
	const [hospitals, setHospitals] = useState([]);
	const [selectedHospital, setSelectedHospital] = useState(null);

	useEffect(() => {
		fetch("/api/states")
			.then(res => res.json())
			.then(data => setStates(data));
	}, []);

	return (
		<div>
		<h1>Hospital Explorer</h1>

		{selectedHospital ? (
			<DetailView hospital={selectedHospital} goBack={() => setSelectedHospital(null)} />
		) : (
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
