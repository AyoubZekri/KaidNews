import React from 'react';
import type { IssuedCertificate, TextElement } from './CertificatesController';

interface Props {
  cert: IssuedCertificate;
}

export const PrintableCertificate: React.FC<Props> = ({ cert }) => {
  const renderText = (element: TextElement) => (
    <div style={{
      position: 'absolute',
      left: `${element.x}%`,
      top: `${element.y}%`,
      transform: 'translate(-50%, -50%)',
      fontWeight: element.fontWeight,
      fontSize: `${element.fontSize}px`, // Print will scale this relative to the container
      color: element.fontColor,
      fontFamily: element.fontFamily,
      textAlign: element.textAlign,
      whiteSpace: 'pre-wrap',
      minWidth: '300px',
      maxWidth: '80%',
      lineHeight: 1.5
    }}>
      {element.text}
    </div>
  );

  return (
    <div className="printable-document" style={{ 
      position: 'relative', 
      width: '100%',
      height: '100vh',
      margin: '0 auto',
      pageBreakAfter: 'always'
    }}>
      <img 
        src={cert.image} 
        alt="Certificate Background" 
        style={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0, zIndex: -1 }} 
      />
      
      {renderText(cert.nameElement)}
      {renderText(cert.dateElement)}
      {renderText(cert.textElement)}
    </div>
  );
};

