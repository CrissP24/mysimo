import React from "react";

function Welcome() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      backgroundColor: "#007A33",
      color: "#FFFFFF",
      fontFamily: "Arial, sans-serif",
      textAlign: "center",
      padding: "20px"
    }}>
      <h1 style={{ fontSize: "48px", marginBottom: "10px" }}>
        ¡Bienvenido a <span style={{ color: "#FFA000" }}>Criss Dev</span>!
      </h1>
      <p style={{ fontSize: "20px", maxWidth: "600px" }}>
        Programación, tecnología y proyectos reales.  
        Aprende, crea y evoluciona con nosotros.
      </p>
    </div>
  );
}

export default Welcome;
