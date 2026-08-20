import { useState } from "react";
import "./App.css";

import {MapContainer,TileLayer,Marker,Popup,useMap,} from "react-leaflet";

import L from "leaflet";

import {Container,Row,Col,Card,Form,Button,Table,Badge,Alert,Spinner,} from "react-bootstrap";

const studentIcon = new L.Icon({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",

  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const DEFAULT_CENTER = [14.5995, 120.9842];

function MapController({ selectedStudent }) {
  const map = useMap();

  if (selectedStudent) {
    map.flyTo(
      [selectedStudent.latitude, selectedStudent.longitude],
      15,
      {
        duration: 1.2,
      }
    );
  }

  return null;
}

function App() {
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    course: "",
    email: "",
    address: "",
  });

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const resetForm = () => {
    setFormData({
      firstname: "",
      lastname: "",
      course: "",
      email: "",
      address: "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.firstname.trim() ||
      !formData.lastname.trim() ||
      !formData.course.trim() ||
      !formData.email.trim() ||
      !formData.address.trim()
    ) {
      setError("Please complete all student information.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const query = encodeURIComponent(formData.address.trim());

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${query}`,{
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to locate the address.");
      }

      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) {
        setError(
          "Address not found. Please enter a more complete or valid address."
        );
        return;
      }

      const result = data[0];

      const newStudent = {
        id: Date.now(),
        firstname: formData.firstname.trim(),
        lastname: formData.lastname.trim(),
        course: formData.course.trim(),
        email: formData.email.trim(),
        address: result.display_name,
        latitude: Number(result.lat),
        longitude: Number(result.lon),
      };

      setStudents((previousStudents) => [
        ...previousStudents,
        newStudent,
      ]);

      setSelectedStudent(newStudent);

      setSuccess(
        `${newStudent.firstname} ${newStudent.lastname} was successfully registered.`
      );

      resetForm();
    } catch (err) {
      console.error(err);

      setError(
        "Something went wrong while locating the address. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    const student = students.find(
      (item) => item.id === id
    );

    if (!student) {
      return;
    }

    const confirmed = window.confirm(
      `Delete ${student.firstname} ${student.lastname}?`
    );

    if (!confirmed) {
      return;
    }

    setStudents((previousStudents) =>
      previousStudents.filter(
        (item) => item.id !== id
      )
    );

    if (
      selectedStudent &&
      selectedStudent.id === id
    ) {
      setSelectedStudent(null);
    }

    setSuccess(
      `${student.firstname} ${student.lastname} was deleted successfully.`
    );
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {}
      <header className="bg-blue-700 text-white shadow-md">
        <Container>
          <div className="py-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="m-0 text-2xl font-bold sm:text-3xl">
                  Student Location System
                </h1>
                <p className="m-0 mt-1 text-sm text-blue-100">
                  Register students and locate their addresses on the map
                </p>
              </div>
            </div>
          </div>
        </Container>

      </header>

      {}
      <main className="py-6 sm:py-8">

        <Container>

          {}

          {error && (
            <Alert
              variant="danger"
              dismissible
              onClose={() => setError("")}
              className="shadow-sm">
              <strong>Error:</strong> {error}
            </Alert>
          )}

          {success && (
            <Alert
              variant="success"
              dismissible
              onClose={() => setSuccess("")}
              className="shadow-sm">
              <strong>Success:</strong> {success}
            </Alert>
          )}
          {}

          <Row className="g-4">
            {}{}{}

            <Col xs={12} lg={7}>
              <Card className="h-100 overflow-hidden border-0 shadow-sm">
                <Card.Header className="bg-white py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="m-0 text-xl font-bold text-slate-800">
                        Student Locations</h2>

                      <p className="m-0 mt-1 text-sm text-slate-500">
                        Registered students are displayed on the map</p>
                    </div>

                    <Badge bg="primary">
                      {students.length}{" "}
                      {students.length === 1
                        ? "Student"
                        : "Students"}
                    </Badge>
                  </div>
                </Card.Header>

                <Card.Body className="p-0">
                  <MapContainer
                    center={DEFAULT_CENTER}
                    zoom={12}
                    scrollWheelZoom={true}
                    style={{
                      height: "560px",width: "100%",}}>

                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>

                    <MapController
                      selectedStudent={selectedStudent}/>

                    {students.map((student) => (

                      <Marker
                        key={student.id}
                        position={[
                          student.latitude,student.longitude,]}
                        icon={studentIcon}
                        eventHandlers={{
                          click: () => {
                            handleSelectStudent(student);
                          },}}>

                        <Popup>
                          <div className="min-w-[220px]">
                            <h5 className="mb-2 font-bold text-slate-800">{student.firstname}{" "}{student.lastname}</h5>
                            <div className="space-y-1 text-sm">
                              <p className="m-0">
                                <strong>Course:</strong>{" "}
                                {student.course}
                              </p>

                              <p className="m-0">
                                <strong>Email:</strong>{" "}
                                {student.email}
                              </p>

                              <p className="m-0">
                                <strong>Address:</strong>{" "}
                                {student.address}
                              </p>

                              <p className="m-0">
                                <strong>Latitude:</strong>{" "}
                                {student.latitude.toFixed(6)}
                              </p>

                              <p className="m-0">
                                <strong>Longitude:</strong>{" "}
                                {student.longitude.toFixed(6)}
                              </p>
                            </div>
                          </div>
                        </Popup>
                      </Marker>

                    ))}
                  </MapContainer>
                </Card.Body>
              </Card>
            </Col>

            {}{}{}

            <Col xs={12} lg={5}>
              <Card className="h-100 border-0 shadow-sm">
                <Card.Header className="bg-white border-bottom py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="m-0 text-xl font-bold text-slate-800">Student Registration</h2>

                      <p className="m-0 mt-1 text-sm text-slate-500">
                        Enter the required student information
                      </p>
                    </div>
                    <Badge bg="primary">
                      Required
                    </Badge>
                  </div>
                </Card.Header>

                <Card.Body className="p-4">
                  <Form onSubmit={handleSubmit}>

                    {}
                    <Form.Group className="mb-3">

                      <Form.Label className="font-semibold text-slate-700">
                        Firstname
                      </Form.Label>

                      <Form.Control
                        type="text"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleChange}
                        placeholder="Enter firstname"
                        autoComplete="given-name"/>
                    </Form.Group>

                    {}
                    <Form.Group className="mb-3">
                      <Form.Label className="font-semibold text-slate-700">
                        Lastname
                      </Form.Label>

                      <Form.Control
                        type="text"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleChange}
                        placeholder="Enter lastname"
                        autoComplete="family-name"/>
                    </Form.Group>

                    {}
                    <Form.Group className="mb-3">
                      <Form.Label className="font-semibold text-slate-700">
                        Course
                      </Form.Label>

                      <Form.Select
                        name="course"
                        value={formData.course}
                        onChange={handleChange}
                      >

                        <option value="">
                          Select course
                        </option>
                        <option value="BSIT">
                          BSIT
                        </option>
                        <option value="BSCS">
                          BSCS
                        </option>
                        <option value="BSIS">
                          BSIS
                        </option>
                      </Form.Select>
                    </Form.Group>
                    {}

                    <Form.Group className="mb-3">
                      <Form.Label className="font-semibold text-slate-700">
                        Email
                      </Form.Label>

                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="student@example.com"
                        autoComplete="email"
                      />

                    </Form.Group>

                    {}
                    <Form.Group className="mb-4">

                      <Form.Label className="font-semibold text-slate-700">
                        Address
                      </Form.Label>

                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Enter complete student address"
                      />

                      <Form.Text className="text-slate-500">
                        The address will be converted into map coordinates.
                      </Form.Text>

                    </Form.Group>
                    {}

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={loading}
                        className="flex-1"
                      >

                        {loading ? (
                          <>
                            <Spinner
                              animation="border"size="sm"className="me-2" />
                            Locating...
                          </>
                        ) : (
                          "Register Student"
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="outline-secondary"
                        onClick={resetForm}
                        disabled={loading}
                      >
                        Clear
                      </Button>
                    </div>
                  </Form>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {}{}{}

          <div className="mt-6 sm:mt-8">
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white py-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="m-0 text-xl font-bold text-slate-800">
                      Registered Students
                    </h2>

                    <p className="m-0 mt-1 text-sm text-slate-500">
                      All registered student information
                    </p>
                  </div>

                  <Badge bg="secondary">
                    Total: {students.length}
                  </Badge>
                </div>
              </Card.Header>

              <Card.Body className="p-0">
                {students.length === 0 ? (
                  <div className="px-4 py-12 text-center">
                    <h3 className="font-semibold text-slate-700">
                      No students registered
                    </h3>

                    <p className="m-0 text-sm text-slate-500">
                      Register a student using the form above
                      to display their location here.
                    </p>
                  </div>

                ) : (
                  <div className="overflow-x-auto">
                    <Table
                      responsive
                      hover
                      striped
                      className="mb-0 align-middle"
                    >
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Firstname</th>
                          <th>Lastname</th>
                          <th>Course</th>
                          <th>Email</th>
                          <th>Address</th>
                          <th>Coordinates</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {students.map(
                          (student, index) => (
                            <tr
                              key={student.id}
                              onClick={() =>
                                handleSelectStudent(student)
                              }
                              className="cursor-pointer"
                            >
                              <td>
                                {index + 1}
                              </td>

                              <td className="font-semibold">
                                {student.firstname}
                              </td>

                              <td className="font-semibold">
                                {student.lastname}
                              </td>

                              <td>
                                <Badge bg="info">
                                  {student.course}
                                </Badge>
                              </td>
                              <td>
                                {student.email}
                              </td>

                              <td className="max-w-xs">
                                <span className="block truncate">
                                  {student.address}
                                </span>
                              </td>

                              <td className="whitespace-nowrap">
                                <div className="text-xs text-slate-600">
                                  <div>
                                    Lat:{" "}
                                    {student.latitude.toFixed(6)}
                                  </div>

                                  <div>
                                    Lng:{" "}
                                    {student.longitude.toFixed(6)}
                                  </div>
                                </div>
                              </td>

                              <td className="text-center">
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={(event) => {
                                    event.stopPropagation();

                                    handleDelete(
                                      student.id
                                    );
                                  }}
                                >
                                  Delete
                                </Button>
                              </td>
                            </tr>

                          )
                        )}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </div>

          {}
          <div className="py-6 text-center">

            <p className="m-0 text-sm text-slate-500">
              Student Location System
            </p>

            <p className="m-0 mt-1 text-xs text-slate-400">
              React • React Bootstrap • Tailwind CSS • React Leaflet
            </p>
          </div>
        </Container>
      </main>
    </div>
  );
}

export default App;