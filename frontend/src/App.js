import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert, Card, Badge, Form, Table } from 'react-bootstrap';

function App() {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [formData, setFormData] = useState({
        name: '',
        brand: '',
        category: '',
        price: ''
    });

    // Завантажуємо товари при відкритті сторінки
    useEffect(() => {
        fetchProducts();
    }, []);

    // Функція GET-запиту (використовується і при старті, і по кнопці, і після додавання)
    const fetchProducts = () => {
        fetch('http://localhost:8080/JAVALR/user', {
            method: 'GET',
            credentials: 'include'
        })
            .then(res => {
                if (!res.ok) throw new Error("Помилка підключення до сервера!");
                return res.json();
            })
            .then(data => setProducts(data))
            .catch(err => console.error("Помилка GET:", err));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const params = new URLSearchParams(formData);

        fetch('http://localhost:8080/JAVALR/user', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            credentials: 'include',
            body: params.toString()
        })
            .then(res => res.json())
            .then(data => {
                setMessage({
                    text: data.message,
                    type: data.status === 'success' ? 'success' : 'danger'
                });

                if (data.status === 'success') {
                    setFormData({ name: '', brand: '', category: '', price: '' });
                    // ОСЬ ТУТ: автоматичне оновлення списку одразу після додавання!
                    fetchProducts();
                }
            })
            .catch(err => {
                console.error("Помилка POST:", err);
                setMessage({ text: "Помилка зв'язку з сервером", type: 'danger' });
            });
    };

    return (
        <Container className="py-5" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Row className="justify-content-center mb-4">
                <Col md={10} className="text-center">
                    <h1 className="fw-bold text-dark mb-2">Система обліку товарів</h1>
                </Col>
            </Row>

            {message.text && (
                <Row className="justify-content-center mb-4">
                    <Col md={10}>
                        <Alert variant={message.type} onClose={() => setMessage({ text: '', type: '' })} dismissible className="shadow-sm border-0">
                            {message.type === 'success' ? '✅ ' : '❌ '} <strong>{message.text}</strong>
                        </Alert>
                    </Col>
                </Row>
            )}

            <Row className="justify-content-center g-4">
                <Col md={4}>
                    <Card className="shadow-sm border-0">
                        <Card.Header className="bg-primary text-white">
                            <h5 className="mb-0">➕ Додати товар</h5>
                        </Card.Header>
                        <Card.Body>
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Назва моделі</Form.Label>
                                    <Form.Control
                                        type="text" name="name"
                                        value={formData.name} onChange={handleChange}
                                        placeholder="Напр. Galaxy S24" required
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Бренд</Form.Label>
                                    <Form.Control
                                        type="text" name="brand"
                                        value={formData.brand} onChange={handleChange}
                                        placeholder="Напр. Samsung" required
                                    />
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
                                    <Form.Control
                                        type="number" step="0.01" name="price"
                                        value={formData.price} onChange={handleChange}
                                        placeholder="0.00" required
                                    />
                                </Form.Group>
                                <div className="d-grid">
                                    <Button variant="success" type="submit" size="lg">
                                        Зберегти в БД
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8}>
                    <Card className="shadow-sm border-0 h-100">
                        <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">📦 База товарів (MySQL)</h5>
                            <div>
                                {/* Кнопочка ручного оновлення */}
                                <Button variant="outline-light" size="sm" onClick={fetchProducts} className="me-3">
                                    🔄 Оновити
                                </Button>
                                <Badge bg="light" text="dark">Всього: {products.length}</Badge>
                            </div>
                        </Card.Header>
                        <Card.Body className="p-0">
                            {products.length === 0 ? (
                                <div className="text-center p-5 text-muted">
                                    <p>База даних порожня або не підключена.</p>
                                </div>
                            ) : (
                                <Table striped hover responsive className="mb-0">
                                    <thead className="table-light">
                                    <tr>
                                        <th>ID</th>
                                        <th>Назва</th>
                                        <th>Бренд</th>
                                        <th>Категорія</th>
                                        <th>Ціна</th>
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