
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router";
import { API_URL } from "../../api/config";
import { registerSchema } from "../../schemas/register.js";

export default function Register() {

    const { login } = useContext(AuthContext);

    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(registerSchema),
        mode: "onBlur"
    });


    const onSubmit = async (data) => {

        try {
            const response = await axios.post(
                `${API_URL}/api/auth/register`,
                data
            );

            login(response.data.user, response.data.token);

            navigate("/", { replace: true });

        } catch (error) {

            const field = error.response?.data?.field;

            const message = error.response?.data?.message ||
                "No se pudo completar el registro.";

            if (["name", "email", "password", "birthDate"].includes(field)) {

                setError(field, {
                    type: "server",
                    message
                });

            } else {

                setError("root", {
                    type: "server",
                    message
                });

            }
        }
    };

    return (

        <main className="auth-page">

            <section className="auth-card auth-card--register">

                {/* PRESENTACIÓN */}

                <aside className="auth-card__aside">

                    <Link to="/" className="auth-card__brand">
                        OpenBook
                    </Link>

                    <div className="auth-card__aside-content">

                        <span>COMENZÁ TU PROPIA HISTORIA</span>

                        <h2>
                            Un mundo
                            <br />
                            entre páginas.
                        </h2>

                        <p>
                            Creá tu cuenta, guardá tus libros favoritos
                            y construí tu propia biblioteca personal.
                        </p>

                    </div>

                    <p className="auth-card__aside-note">
                        CADA LECTOR, UN MUNDO
                    </p>

                </aside>

                {/* FORMULARIO */}

                <div className="auth-card__content">

                    <div className="auth-form-wrap">

                        <header className="auth-header">

                            <span className="auth-header__eyebrow">
                                NUEVO LECTOR
                            </span>

                            <h1>Crear cuenta</h1>

                            <p>
                                Completá tus datos para comenzar.
                            </p>

                        </header>


                        <form
                            className="auth-form"
                            onSubmit={handleSubmit(onSubmit)}
                        >

                            <div className="auth-field">

                                <label htmlFor="name">
                                    Nombre de usuario
                                </label>

                                <input
                                    className="auth-input"
                                    type="text"
                                    id="name"
                                    placeholder="Tu nombre"
                                    autoComplete="name"
                                    aria-invalid={Boolean(errors.name)}
                                    {...register("name")}
                                />

                                {errors.name && (
                                    <p className="auth-field__error">
                                        {errors.name.message}
                                    </p>
                                )}

                            </div>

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
                                    {...register("email")}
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
                                    placeholder="Crea una contraseña"
                                    autoComplete="new-password"
                                    aria-invalid={Boolean(errors.password)}
                                    {...register("password")}
                                />

                                {errors.password && (
                                    <p className="auth-field__error">
                                        {errors.password.message}
                                    </p>
                                )}

                            </div>

                            <div className="auth-field">

                                <label htmlFor="birthDate">
                                    Fecha de nacimiento
                                </label>

                                <input
                                    className="auth-input"
                                    type="date"
                                    id="birthDate"
                                    autoComplete="bday"
                                    aria-invalid={Boolean(errors.birthDate)}
                                    {...register("birthDate")}
                                />

                                {errors.birthDate && (
                                    <p className="auth-field__error">
                                        {errors.birthDate.message}
                                    </p>
                                )}

                            </div>

                            {errors.root && (
                                <p className="auth-form__error" role="alert">
                                    {errors.root.message}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "Registrando..." : "Crear cuenta"}
                            </button>

                        </form>

                        <p className="auth-switch">
                            ¿Ya tenés una cuenta? <Link to="/login">Iniciá sesión</Link>
                        </p>

                    </div>

                </div>

            </section>

        </main>

    );
}
