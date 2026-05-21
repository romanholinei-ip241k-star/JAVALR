import React, { useState } from 'react';
import { Container, Row, Col, Button, Alert, Card, Badge, ListGroup } from 'react-bootstrap';

function App() {
    const [backendData, setBackendData] = useState(null);
    const [message, setMessage] = useState('');

    const handleStartSession = () => {
        fetch('http://localhost:8080/JAVALR/user', {
            method: 'POST',
            credentials: 'include'
        })
            .then(res => {
                if (!res.ok) throw new Error("CORS або помилка сервера!");
                return res.json();
            })
            .then(data => {
                setMessage(data.message);
                setBackendData(null);
            })
            .catch(err => console.error("Помилка POST:", err));
    };

    const handleFetchData = () => {
        fetch('http://localhost:8080/JAVALR/user/Roman?param=ReactClient', {
            method: 'GET',
            credentials: 'include'
        })
            .then(res => {
                if (!res.ok) throw new Error("CORS або помилка сервера!");
                return res.json();
            })
            .then(data => setBackendData(data))
            .catch(err => console.error("Помилка GET:", err));
    };

    return (
        <Container className="py-5" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Row className="justify-content-center mb-5">
                <Col md={8} className="text-center">
                    <h1 className="fw-bold text-dark mb-3">Основи сервлетів</h1>
                    <h4 className="text-muted">Лабораторна робота №1 | Roman Holinei</h4>
                </Col>
            </Row>

            <Row className="justify-content-center mb-4 g-3">
                <Col md={4} className="d-grid">
                    <Button variant="outline-primary" size="lg" onClick={handleStartSession} className="shadow-sm">
                        ⚙️ Згенерувати Session & Cookies
                    </Button>
                </Col>
                <Col md={4} className="d-grid">
                    <Button variant="outline-success" size="lg" onClick={handleFetchData} className="shadow-sm">
                        📥 Завантажити дані з Tomcat
                    </Button>
                </Col>
            </Row>

            {message && (
                <Row className="justify-content-center mb-4">
                    <Col md={8}>
                        <Alert variant="success" onClose={() => setMessage('')} dismissible className="shadow-sm border-0">
                            ✅ <strong>Статус сервера:</strong> {message}
                        </Alert>
                    </Col>
                </Row>
            )}

            {backendData && (
                <Row className="justify-content-center">
                    <Col md={8}>
                        <Card className="shadow-sm border-0">
                            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
                                <span>Результат обробки HTTP-запиту (JSON)</span>
                                <Badge bg="light" text="dark">HTTP 200 OK</Badge>
                            </Card.Header>
                            <ListGroup variant="flush">
                                <ListGroup.Item className="d-flex justify-content-between align-items-center py-3">
                                    <span className="fw-semibold">Параметр запиту (@RequestParam)</span>
                                    <Badge bg="primary" pill className="fs-6">{backendData.requestParam}</Badge>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex justify-content-between align-items-center py-3">
                                    <span className="fw-semibold">Змінна шляху URL (@PathVariable)</span>
                                    <Badge bg="success" pill className="fs-6">{backendData.pathVariable}</Badge>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex justify-content-between align-items-center py-3">
                                    <span className="fw-semibold">Поточний користувач (HttpSession)</span>
                                    <Badge bg={backendData.sessionUser === "Гість" ? "secondary" : "danger"} pill className="fs-6">
                                        {backendData.sessionUser}
                                    </Badge>
                                </ListGroup.Item>
                            </ListGroup>
                        </Card>
                    </Col>
                </Row>
            )}
        </Container>
    );
}

export default App;