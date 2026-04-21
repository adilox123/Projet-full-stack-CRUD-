import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [cars, setCars] = useState([]);
  const [formData, setFormData] = useState({ name: '', brand: '', price: '' });
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);


  const [searchTerm, setSearchTerm] = useState('');

  const fetchCars = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/cars');
      setCars(response.data.data);
    } catch (error) {
      console.error("Erreur de connexion :", error);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSend = new FormData();
    dataToSend.append('name', formData.name);
    dataToSend.append('brand', formData.brand);
    dataToSend.append('price', formData.price);
    if (imageFile) {
      dataToSend.append('image', imageFile);
    }

    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/cars/${editingId}`, dataToSend);
        setEditingId(null);
      } else {
        await axios.post('http://localhost:5000/api/cars', dataToSend);
      }
      setFormData({ name: '', brand: '', price: '' });
      setImageFile(null);
      document.getElementById('imageInput').value = "";
      fetchCars();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde :", error);
    }
  };

  const handleDeleteCar = async (id) => {
    if (window.confirm("Es-tu sûr de vouloir supprimer cette voiture ?")) {
      try {
        await axios.delete(`http://localhost:5000/api/cars/${id}`);
        fetchCars(); 
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
      }
    }
  };

  const handleEditClick = (car) => {
    setEditingId(car.id);
    setFormData({ name: car.name, brand: car.brand, price: car.price });
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ name: '', brand: '', price: '' });
    setImageFile(null);
    document.getElementById('imageInput').value = "";
  };


  const filteredCars = cars.filter((car) => {
    
    const searchLower = searchTerm.toLowerCase();
    return (
      car.brand.toLowerCase().includes(searchLower) || 
      car.name.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Mon Catalogue Automobile 🚗</h1>

      {/* Le formulaire (inchangé) */}
      <div style={{ background: editingId ? '#fff3cd' : '#f4f4f4', padding: '20px', marginBottom: '20px', borderRadius: '8px', border: editingId ? '2px solid #ffeeba' : 'none' }}>
        <h2>{editingId ? "Modifier le véhicule" : "Ajouter un véhicule"}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input type="text" placeholder="Marque" required value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} />
          <input type="text" placeholder="Modèle" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          <input type="number" placeholder="Prix" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
          <input type="file" id="imageInput" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} style={{ background: 'white', padding: '5px' }} />
          <button type="submit" style={{ background: editingId ? 'orange' : 'blue', color: 'white', padding: '5px 15px', cursor: 'pointer', border: 'none', borderRadius: '4px' }}>
            {editingId ? "Mettre à jour" : "Ajouter"}
          </button>
          {editingId && <button type="button" onClick={cancelEdit} style={{ background: 'gray', color: 'white', padding: '5px 15px', cursor: 'pointer', border: 'none', borderRadius: '4px' }}>Annuler</button>}
        </form>
      </div>
      
      
      <div style={{ marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="🔍 Rechercher une marque (ex: BMW) ou un modèle..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '10px', width: '100%', maxWidth: '400px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '16px' }}
        />
      </div>

 
      {filteredCars.length === 0 ? (
        <p>Aucune voiture ne correspond à ta recherche (ou le catalogue est vide).</p>
      ) : (
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {filteredCars.map((car) => (
            <div key={car.id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', width: '250px', display: 'flex', flexDirection: 'column' }}>
              {car.image && <img src={car.image} alt={car.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px' }} />}
              <h2>{car.brand} {car.name}</h2>
              <p style={{ fontSize: '18px', fontWeight: 'bold', color: 'green', flexGrow: 1 }}>{car.price} €</p>
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button onClick={() => handleEditClick(car)} style={{ background: 'orange', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', flex: 1 }}>Modifier</button>
                <button onClick={() => handleDeleteCar(car.id)} style={{ background: 'red', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', flex: 1 }}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;