import React from 'react';

export default function Brand({ center = false }) {
  return (
    <div className={`brand${center ? ' brand--center' : ''}`}>
      <span className="brand__mark"><img src={`${process.env.PUBLIC_URL}/safechild-mark.svg`} alt="" /></span>
      <span>SafeChild</span>
    </div>
  );
}
