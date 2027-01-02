package com.curavault.prescription.repository;

import com.curavault.prescription.domain.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    Optional<Prescription> findByPrescriptionId(String prescriptionId);

    List<Prescription> findByPatientIdAndDrugNameAndStatusOrderByTimestampDesc(
            String patientId, String drugName, String status);

    Optional<Prescription> findTop1ByPatientIdAndStatusOrderByTimestampDesc(
            String patientId, String status);
}