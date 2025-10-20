// src/Home.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const API_URL = 'http://localhost:3000/api/dogs';
  const UPLOAD_BASE = 'http://localhost:3001/uploads/';
  const buildImageUrl = (raw) => {
    if (!raw) return '';
    const val = String(raw).replace(/\\/g, '/');
    if (val.startsWith('http')) return val;
    const file = val.startsWith('/uploads/') ? val.replace(/^\/uploads\//, '') : val.replace(/^\/?/, '');
    return `${UPLOAD_BASE}${file}`;
  };
  const [selectedDog, setSelectedDog] = useState(null);

  useEffect(() => {
    const fetchDogs = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(API_URL);
        const data = response.data;
        let dogsArray = [];

        if (Array.isArray(data)) dogsArray = data;
        else if (Array.isArray(data.dogs)) dogsArray = data.dogs;
        else if (Array.isArray(data.items)) dogsArray = data.items;
        else if (data && data.data && Array.isArray(data.data)) dogsArray = data.data;

        setDogs(dogsArray);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDogs();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setSearching(true);
      setError(null);
      const url = query && query.trim() ? `${API_URL}?nome=${encodeURIComponent(query.trim())}` : API_URL;
      const response = await axios.get(url);
      const data = response.data;
      let dogsArray = [];
      if (Array.isArray(data)) dogsArray = data;
      else if (Array.isArray(data.dogs)) dogsArray = data.dogs;
      else if (Array.isArray(data.items)) dogsArray = data.items;
      else if (data && data.data && Array.isArray(data.data)) dogsArray = data.data;
      setDogs(dogsArray);
    } catch (err) {
      setError(err);
    } finally {
      setSearching(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm('Deseja realmente excluir este cachorro?');
    if (!confirm) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setDogs((prev) => prev.filter((d) => (d._id || d.id) !== id));
    } catch (err) {
      setError(err);
    }
  };

  if (loading) return <div className="text-center mt-5">Carregando...</div>;

  return (
    <div className="home-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <form className="d-flex w-100 me-3" onSubmit={handleSearch}>
          <input
            type="text"
            className="form-control me-2"
            placeholder="Pesquisar por nome"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-outline-primary" type="submit" disabled={searching}>
            {searching ? 'Buscando...' : 'Buscar'}
          </button>
        </form>
        <Link to="/cadastro" className="btn btn-success">Cadastrar Novo Cachorro</Link>
      </div>

      {error && (
        <div className="alert alert-danger text-center" role="alert">
          Erro ao buscar cachorros. Verifique o backend e o console.
        </div>
      )}

      {dogs.length === 0 ? (
        <div className="alert alert-info text-center" role="alert">
          Nenhum cachorro cadastrado ainda.
        </div>
      ) : (
        <div className="row g-4 pet-grid">
          {dogs.map((dog) => (
            <div key={dog._id || dog.id || Math.random()} className="col-md-4 mb-4">
              <div className="card pet-card h-100">
                {dog.foto && (
                  <div className="pet-image-wrap">
                    <img
                      src={buildImageUrl(dog.foto)}
                      className="pet-image"
                      alt={dog.nome || 'Cachorro'}
                      onClick={() => setSelectedDog(dog)}
                      style={{ cursor: 'zoom-in' }}
                    />
                  </div>
                )}
                <div className="card-body text-center">
                  <h5 className="card-title pet-name">{dog.nome || '—'}</h5>
                  <p className="card-text pet-info">
                    <span><strong>Raça:</strong> {dog.raca || '—'}</span>
                    <span><strong>Peso:</strong> {dog.peso || '—'} {dog.peso ? 'kg' : ''}</span>
                    <span><strong>Idade:</strong> {dog.idade || '—'} {dog.idade ? 'anos' : ''}</span>
                    <span><strong>Dono:</strong> {dog.proprietario || '—'}</span>
                  </p>
                  <div className="d-flex justify-content-center gap-2">
                    <Link to={`/editar/${dog._id || dog.id}`} className="btn btn-sm btn-edit">Editar</Link>
                    {(dog._id || dog.id) && (
                      <button className="btn btn-sm btn-delete" onClick={() => handleDelete(dog._id || dog.id)}>Excluir</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Modal de visualização da foto e detalhes */}
      {selectedDog && (
        <div className="modal-overlay" onClick={() => setSelectedDog(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" aria-label="Fechar" onClick={() => setSelectedDog(null)}>×</button>
            {selectedDog.foto && (
              <div className="modal-image-wrap">
                <img
                  src={buildImageUrl(selectedDog.foto)}
                  alt={selectedDog.nome || 'Cachorro'}
                />
              </div>
            )}
            <div className="modal-body">
              <h3 className="mb-2">{selectedDog.nome || '—'}</h3>
              <div className="modal-info-grid">
                <div><strong>Raça:</strong> {selectedDog.raca || '—'}</div>
                <div><strong>Peso:</strong> {selectedDog.peso || '—'} {selectedDog.peso ? 'kg' : ''}</div>
                <div><strong>Idade:</strong> {selectedDog.idade || '—'} {selectedDog.idade ? 'anos' : ''}</div>
                <div><strong>Dono:</strong> {selectedDog.proprietario || '—'}</div>
                {selectedDog.description && <div className="mt-2"><strong>Descrição:</strong> {selectedDog.description}</div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
