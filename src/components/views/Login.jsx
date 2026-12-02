
import { useState, useContext } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router";
import { API_URL } from "../../api/config";

export default function Login() {

    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm();

    const [error, setError] = useState("");

    const { login } = useContext(AuthContext);


    const onSubmit = async (data) => {

        setError("");

        try {
            const response = await axios.post(
                `${API_URL}/api/auth/login`,
                data
            );

            login(response.data.user, response.data.token);

            navigate("/", { replace: true });

        } catch (error) {

            if (error.response?.status === 401) {
                setError("Correo electrónico o contraseña incorrectos.");
            } else {
                setError("No se pudo iniciar sesión. Intentalo nuevamente.");
            }

        }
    };


    return (

        <main className="auth-page">

            <section className="auth-card auth-card--login">

                {/* PRESENTACIÓN */}

                <aside className="auth-card__aside">

                    <Link to="/" className="auth-card__brand">
                        OpenBook
                    </Link>

                    <div className="auth-card__aside-content">

                        <span>UN LUGAR PARA TUS HISTORIAS</span>

                        <h2>
                            Cada libro,
                            <br />
                            una historia.
                        </h2>

                        <p>
                            Recuperá tus lecturas, organizá tu biblioteca
                            y seguí descubriendo nuevos mundos.
                        </p>

                    </div>

                    <p className="auth-card__aside-note">
                        TU BIBLIOTECA PERSONAL
                    </p>

                </aside>

                {/* FORMULARIO */}

                <div className="auth-card__content">

                    <div className="auth-form-wrap">

                        <header className="auth-header">

                            <span className="auth-header__eyebrow">
                                BIENVENIDO DE NUEVO
                            </span>

                            <h1>Iniciar sesión</h1>

                            <p>
                                Ingresa tus datos para acceder a tu cuenta.
                            </p>

                        </header>

                        <form
                            className="auth-form"
                            onSubmit={handleSubmit(onSubmit)}
                        >

                            <div className="auth-field">

                                <label htmlFor="email">
                                    Correo electrónico
                                </label>

                                <input
                                    className="auth-input"
                                    type="email"
                                    id="email"
                                    placeholder="tu@email.com"
                                    autoComplete="email"
                                    aria-invalid={Boolean(errors.email)}
                                    {...register("email", {
                                        required: "El campo es obligatorio"
                                    })}
                                />

                                {errors.email && (
                                    <p className="auth-field__error">
                                        {errors.email.message}
                                    </p>
                                )}

                            </div>

                            <div className="auth-field">

                                <label htmlFor="password">
                                    Contraseña
                                </label>

                                <input
                                    className="auth-input"
                                    type="password"
                                    id="password"
                                    placeholder="Ingresa tu contraseña"
                                    autoComplete="current-password"
                                    aria-invalid={Boolean(errors.password)}
                                    {...register("password", {
                                        required: "El campo es obligatorio"
                                    })}
                                />

                                {errors.password && (
                                    <p className="auth-field__error">
                                        {errors.password.message}
                                    </p>
                                )}

                            </div>

                            {error && (
                                <p className="auth-form__error" role="alert">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "Ingresando..." : "Ingresar"}
                            </button>
                        </form>

                        <p className="auth-switch">
                            ¿Todavía no tenés una cuenta? <Link to="/register">Registrate</Link>
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}
