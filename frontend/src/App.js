import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert, Card, Badge, Form, Table, InputGroup } from 'react-bootstrap';

function App() {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [searchId, setSearchId] = useState(''); // Стан для пошуку за ID

    const [formData, setFormData] = useState({
        name: '',
        brand: '',
        category: '',
        price: ''
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    // Функція отримання всіх товарів
    const fetchProducts = () => {
        fetch('http://localhost:8080/JAVALR/user', {
            method: 'GET',
            credentials: 'include'
        })
            .then(res => res.json())
            .then(data => setProducts(data))
            .catch(err => console.error("Помилка отримання даних:", err));
    };

    // Функція пошуку за ID
    const handleSearch = (e) => {
        e.preventDefault();

        if (!searchId.trim()) {
            fetchProducts(); // Якщо поле порожнє, завантажуємо всі
            return;
        }

        fetch(`http://localhost:8080/JAVALR/user?id=${searchId}`, {
            method: 'GET',
            credentials: 'include'
        })
            .then(res => res.json())
            .then(data => {
                setProducts(data); // Сервлет повертає масив, навіть якщо там 1 елемент
                if (data.length === 0) {
                    setMessage({ text: `Товар з ID ${searchId} не знайдено!`, type: 'warning' });
                } else {
                    setMessage({ text: '', type: '' });
                }
            })
            .catch(err => console.error("Помилка пошуку:", err));
    };

    // Функція очищення пошуку
    const clearSearch = () => {
        setSearchId('');
        setMessage({ text: '', type: '' });
        fetchProducts();
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            const params = new URLSearchParams({ id: editId, ...formData });
            fetch(`http://localhost:8080/JAVALR/user?${params.toString()}`, {
                method: 'PUT',
                credentials: 'include'
            })
                .then(res => res.json())
                .then(data => {
                    setMessage({ text: data.message, type: data.status === 'success' ? 'success' : 'danger' });
                    if (data.status === 'success') {
                        cancelEdit();
                        clearSearch(); // Після редагування оновлюємо таблицю
                    }
                })
                .catch(err => console.error(err));
        } else {
            const params = new URLSearchParams(formData);
            fetch('http://localhost:8080/JAVALR/user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                credentials: 'include',
                body: params.toString()
            })
                .then(res => res.json())
                .then(data => {
                    setMessage({ text: data.message, type: data.status === 'success' ? 'success' : 'danger' });
                    if (data.status === 'success') {
                        setFormData({ name: '', brand: '', category: '', price: '' });
                        clearSearch(); // Після додавання оновлюємо таблицю
                    }
                })
                .catch(err => console.error(err));
        }
    };

    const handleEditClick = (product) => {
        setIsEditing(true);
        setEditId(product.id);
        setFormData({
            name: product.name,
            brand: product.brand,
            category: product.category,
            price: product.price
        });
    };

    const cancelEdit = () => {
        setIsEditing(false);
        setEditId(null);
        setFormData({ name: '', brand: '', category: '', price: '' });
    };

    const handleDelete = (id) => {
        if (window.confirm(`Ви дійсно бажаєте видалити товар з ID: ${id}?`)) {
            fetch(`http://localhost:8080/JAVALR/user?id=${id}`, {
                method: 'DELETE',
                credentials: 'include'
            })
                .then(res => res.json())
                .then(data => {
                    setMessage({ text: data.message, type: data.status === 'success' ? 'success' : 'danger' });
                    clearSearch(); // Після видалення оновлюємо таблицю
                })
                .catch(err => console.error(err));
        }
    };

    return (
        <Container className="py-5" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Row className="justify-content-center mb-4">
                <Col md={12} className="text-center">
                    <h1 className="fw-bold text-dark mb-2">Система обліку товарів</h1>
                </Col>
            </Row>

            {message.text && (
                <Row className="justify-content-center mb-4">
                    <Col md={12}>
                        <Alert variant={message.type} onClose={() => setMessage({ text: '', type: '' })} dismissible className="shadow-sm border-0">
                            <strong>{message.text}</strong>
                        </Alert>
                    </Col>
                </Row>
            )}

            <Row className="justify-content-center g-4">
                <Col lg={4} md={5}>
                    <Card className="shadow-sm border-0">
                        <Card.Header className={isEditing ? "bg-warning text-dark" : "bg-primary text-white"}>
                            <h5 className="mb-0">{isEditing ? "📝 Редагувати товар" : "➕ Додати товар"}</h5>
                        </Card.Header>
                        <Card.Body>
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Назва моделі</Form.Label>
                                    <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Бренд</Form.Label>
                                    <Form.Control type="text" name="brand" value={formData.brand} onChange={handleChange} required />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Категорія</Form.Label>
                                    <Form.Select name="category" value={formData.category} onChange={handleChange} required>
                                        <option value="">Оберіть категорію...</option>
                                        <option value="Комп'ютери">Комп'ютери</option>
                                        <option value="Електроніка">Електроніка</option>
                                        <option value="Побутова техніка">Побутова техніка</option>
                                        <option value="Аудіо">Аудіо</option>
                                    </Form.Select>
                                </Form.Group>
                                <Form.Group className="mb-4">
                                    <Form.Label>Ціна (₴)</Form.Label>
                                    <Form.Control type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} required />
                                </Form.Group>
                                <div className="d-grid gap-2">
                                    <Button variant={isEditing ? "warning" : "success"} type="submit">
                                        {isEditing ? "Зберегти зміни" : "Зберегти в БД"}
                                    </Button>
                                    {isEditing && (
                                        <Button variant="outline-secondary" onClick={cancelEdit}>
                                            Скасувати
                                        </Button>
                                    )}
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={8} md={7}>
                    <Card className="shadow-sm border-0 h-100">
                        <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">📦 База товарів (MySQL Pool)</h5>
                            <Badge bg="light" text="dark">Відображено: {products.length}</Badge>
                        </Card.Header>

                        {/* Нова панель інструментів: Пошук та Оновлення */}
                        <div className="bg-light p-3 border-bottom d-flex justify-content-between align-items-center">
                            <Form onSubmit={handleSearch} className="d-flex flex-grow-1 me-4">
                                <InputGroup size="sm">
                                    <Form.Control
                                        type="number"
                                        placeholder="Введіть ID товару..."
                                        value={searchId}
                                        onChange={(e) => setSearchId(e.target.value)}
                                        min="1"
                                    />
                                    <Button variant="primary" type="submit">🔍 Знайти</Button>
                                    {searchId && (
                                        <Button variant="outline-secondary" onClick={clearSearch}>✖ Скинути</Button>
                                    )}
                                </InputGroup>
                            </Form>
                            <Button variant="outline-dark" size="sm" onClick={clearSearch} className="text-nowrap">
                                🔄 Оновити всі
                            </Button>
                        </div>

                        <Card.Body className="p-0">
                            {products.length === 0 ? (
                                <div className="text-center p-5 text-muted"><p>За вашим запитом нічого не знайдено.</p></div>
                            ) : (
                                <Table striped hover responsive className="mb-0 align-middle">
                                    <thead className="table-light">
                                    <tr>
                                        <th>ID</th>
                                        <th>Назва</th>
                                        <th>Бренд</th>
                                        <th>Категорія</th>
                                        <th>Ціна</th>
                                        <th className="text-center">Дії</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td className="fw-bold">{product.id}</td>
                                            <td>{product.name}</td>
                                            <td><Badge bg="secondary">{product.brand}</Badge></td>
                                            <td>{product.category}</td>
                                            <td className="text-success fw-bold">{product.price.toFixed(2)} ₴</td>
                                            <td className="text-center text-nowrap">
                                                <Button variant="outline-warning" size="sm" className="me-2" onClick={() => handleEditClick(product)}>✏️</Button>
                                                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(product.id)}>🗑️</Button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </Table>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default App;