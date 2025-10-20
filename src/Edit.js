// src/Edit.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const Edit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nome: '',
    raca: '',
    peso: '',
    idade: '',
    proprietario: '',
    description: '',
  });
  const [foto, setFoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const API_URL = 'http://localhost:3000/api/dogs';
  const UPLOAD_BASE = 'http://localhost:3001/uploads/';
  const buildImageUrl = (raw) => {
    if (!raw) return '';
    const val = String(raw).replace(/\\/g, '/');
    if (val.startsWith('http')) return val;
    const file = val.startsWith('/uploads/') ? val.replace(/^\/uploads\//, '') : val.replace(/^\/?/, '');
    return `${UPLOAD_BASE}${file}`;
  };

  useEffect(() => {
    const fetchDog = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await axios.get(`${API_URL}/${id}`);
        const dog = res.data || {};
        setFormData({
          nome: dog.nome || '',
          raca: dog.raca || '',
          peso: dog.peso ?? '',
          idade: dog.idade ?? '',
          proprietario: dog.proprietario || '',
          description: dog.description || '',
        });
        if (dog.foto) setPreview(buildImageUrl(dog.foto));
      } catch (err) {
        setError('Erro ao carregar dados do cachorro.');
      } finally {
        setLoading(false);
      }
    };

    fetchDog();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFoto(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const dataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        dataToSend.append(key, value ?? '');
      });
      if (foto) dataToSend.append('foto', foto);

      await axios.put(`${API_URL}/${id}`, dataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('Cachorro atualizado com sucesso!');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      setError('Erro ao salvar alterações.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center mt-5">Carregando...</div>;

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8 col-sm-10">
          <div className="card shadow-lg border-0">
            <div className="card-header bg-primary text-white text-center">
              <h2 className="mb-0">Editar Cachorro</h2>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="nome" className="form-label">Nome</label>
                  <input type="text" className="form-control" id="nome" name="nome" value={formData.nome} onChange={handleChange} required />
                </div>

                <div className="mb-3">
                  <label htmlFor="raca" className="form-label">Raça</label>
                  <input type="text" className="form-control" id="raca" name="raca" value={formData.raca} onChange={handleChange} required />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="peso" className="form-label">Peso (kg)</label>
                    <input type="number" step="0.1" className="form-control" id="peso" name="peso" value={formData.peso} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label htmlFor="idade" className="form-label">Idade (anos)</label>
                    <input type="number" className="form-control" id="idade" name="idade" value={formData.idade} onChange={handleChange} required />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="proprietario" className="form-label">Proprietário</label>
                  <input type="text" className="form-control" id="proprietario" name="proprietario" value={formData.proprietario} onChange={handleChange} required />
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label">Descrição (opcional)</label>
                  <textarea id="description" name="description" className="form-control" rows={3} value={formData.description} onChange={handleChange} />
                </div>

                <div className="mb-4">
                  <label htmlFor="foto" className="form-label">Foto (opcional)</label>
                  <input type="file" className="form-control" id="foto" name="foto" accept="image/*" onChange={handleFileChange} />
                  {preview && (
                    <div className="mt-3 text-center">
                      <img src={preview} alt="Pré-visualização" style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '8px', objectFit: 'cover' }} />
                    </div>
                  )}
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <div className="d-flex justify-content-between">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
                  <button type="button" className="btn btn-outline-secondary btn-lg" onClick={() => navigate('/')}>Cancelar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Edit;
