// context/ConsultasContext.js
import React, { createContext, useMemo, useState } from "react";
import {
  searchDoctors,
  getDoctor,
  createAppointment,
  listAppointments,
  cancelAppointment,
  createPrescription,
  listPrescriptions,
  updatePrescription,
} from "../services/consultasRepo";

export const ConsultasContext = createContext();

export function ConsultasProvider({ children }) {
  const [filters, setFilters] = useState({
    specialty: "",
    city: "",
    language: "",
  });

  const [prescriptions, setPrescriptions] = useState([]);

  const updatePrescriptionInState = (id, updates) => {
    setPrescriptions((prev) =>
      prev.map((pres) => (pres.id === id ? { ...pres, ...updates } : pres))
    );
  };

  const loadPrescriptions = async (email) => {
    try {
      const data = await listPrescriptions(email);
      setPrescriptions(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const updatePrescriptionWithSync = async (id, updates) => {
    try {
      await updatePrescription(id, updates);
      updatePrescriptionInState(id, updates);
      return true;
    } catch (error) {
      return false;
    }
  };

  const value = useMemo(
    () => ({
      filters,
      setFilters,
      searchDoctors,
      getDoctor,
      createAppointment,
      listAppointments,
      cancelAppointment,
      createPrescription,
      listPrescriptions: loadPrescriptions,
      updatePrescription: updatePrescriptionWithSync,
      prescriptions,
      refreshPrescriptions: loadPrescriptions,
    }),
    [filters, prescriptions]
  );

  return (
    <ConsultasContext.Provider value={value}>
      {children}
    </ConsultasContext.Provider>
  );
}
