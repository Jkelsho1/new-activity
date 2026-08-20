import { useState } from "react";
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

function MaterialUI() {
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [grade, setGrade] = useState("");
    const [students, setStudents] = useState([]);
    const [success, setSuccess] = useState(false);

    const handleAdd = () => {
        if (!name || !grade) return
        setStudents((prev) => [...[prev, { name, course, grade: Number(grade)}]])
        setName('')
        setGrade('')
        setSuccess(true)
        setTimeout(() => setSuccess(false), 2000)
    }

    return (
        <div>
            <Card variant="outlined"> test </Card>   
        </div>
    )
}

export default MaterialUI;