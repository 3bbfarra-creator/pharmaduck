const mockDriveData = {
  years: [
    {
      id: 'year_2020',
      name: '2020',
      semesters: [
        {
          id: 'sem_2020_fall',
          name: 'Fall 2020',
          subjects: [
            {
              id: 'subj_2020_fall_math101',
              name: 'Mathematics 101',
              files: [
                {
                  id: 'file_2020_fall_math101_001',
                  name: 'Calculus_Fundamentals.pdf',
                  mimeType: 'application/pdf',
                  size: 2048576,
                  createdTime: '2020-09-01T10:30:00Z'
                },
                {
                  id: 'file_2020_fall_math101_002',
                  name: 'Derivatives_and_Integrals.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2020-09-05T14:15:00Z'
                },
                {
                  id: 'file_2020_fall_math101_003',
                  name: 'Practice_Problems.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-09-10T09:45:00Z'
                },
                {
                  id: 'file_2020_fall_math101_004',
                  name: 'Exam_Review.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2020-10-15T11:20:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_physics101',
              name: 'Physics 101',
              files: [
                {
                  id: 'file_2020_fall_physics101_001',
                  name: 'Mechanics_Introduction.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2020-09-02T13:00:00Z'
                },
                {
                  id: 'file_2020_fall_physics101_002',
                  name: 'Newton_Laws.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2020-09-08T10:30:00Z'
                },
                {
                  id: 'file_2020_fall_physics101_003',
                  name: 'Lab_Report_Template.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 256000,
                  createdTime: '2020-09-12T15:45:00Z'
                },
                {
                  id: 'file_2020_fall_physics101_004',
                  name: 'Experiment_Diagrams.png',
                  mimeType: 'image/png',
                  size: 4194304,
                  createdTime: '2020-09-20T12:00:00Z'
                },
                {
                  id: 'file_2020_fall_physics101_005',
                  name: 'Midterm_Solutions.pdf',
                  mimeType: 'application/pdf',
                  size: 1048576,
                  createdTime: '2020-10-20T09:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_english101',
              name: 'English 101',
              files: [
                {
                  id: 'file_2020_fall_english101_001',
                  name: 'Writing_Guide.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2020-09-03T11:00:00Z'
                },
                {
                  id: 'file_2020_fall_english101_002',
                  name: 'Essay_Examples.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 768000,
                  createdTime: '2020-09-10T14:30:00Z'
                },
                {
                  id: 'file_2020_fall_english101_003',
                  name: 'Literature_Analysis.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2020-09-17T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_chemistry101',
              name: 'Chemistry 101',
              files: [
                {
                  id: 'file_2020_fall_chemistry101_001',
                  name: 'Periodic_Table.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2020-09-04T09:30:00Z'
                },
                {
                  id: 'file_2020_fall_chemistry101_002',
                  name: 'Chemical_Reactions.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2020-09-11T13:15:00Z'
                },
                {
                  id: 'file_2020_fall_chemistry101_003',
                  name: 'Lab_Safety_Guide.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-09-06T08:45:00Z'
                },
                {
                  id: 'file_2020_fall_chemistry101_004',
                  name: 'Molecular_Structures.png',
                  mimeType: 'image/png',
                  size: 5242880,
                  createdTime: '2020-09-18T11:30:00Z'
                },
                {
                  id: 'file_2020_fall_chemistry101_005',
                  name: 'Stoichiometry_Problems.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2020-10-01T14:00:00Z'
                },
                {
                  id: 'file_2020_fall_chemistry101_006',
                  name: 'Exam_Prep.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 640000,
                  createdTime: '2020-10-25T10:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_history101',
              name: 'History 101',
              files: [
                {
                  id: 'file_2020_fall_history101_001',
                  name: 'Ancient_Civilizations.pdf',
                  mimeType: 'application/pdf',
                  size: 4718592,
                  createdTime: '2020-09-07T10:00:00Z'
                },
                {
                  id: 'file_2020_fall_history101_002',
                  name: 'Timeline_Chart.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2020-09-14T15:30:00Z'
                },
                {
                  id: 'file_2020_fall_history101_003',
                  name: 'Research_Paper_Guidelines.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2020-09-21T09:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_biology101',
              name: 'Biology 101',
              files: [
                {
                  id: 'file_2020_fall_biology101_001',
                  name: 'Cell_Structure.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2020-09-06T12:30:00Z'
                },
                {
                  id: 'file_2020_fall_biology101_002',
                  name: 'Mitosis_Diagram.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2020-09-13T14:00:00Z'
                },
                {
                  id: 'file_2020_fall_biology101_003',
                  name: 'Genetics_Notes.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 640000,
                  createdTime: '2020-09-19T11:15:00Z'
                },
                {
                  id: 'file_2020_fall_biology101_004',
                  name: 'Evolution_Study_Guide.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2020-10-05T10:45:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_computerscience101',
              name: 'Computer Science 101',
              files: [
                {
                  id: 'file_2020_fall_computerscience101_001',
                  name: 'Programming_Basics.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2020-09-09T13:45:00Z'
                },
                {
                  id: 'file_2020_fall_computerscience101_002',
                  name: 'Algorithm_Examples.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-09-16T09:30:00Z'
                },
                {
                  id: 'file_2020_fall_computerscience101_003',
                  name: 'Data_Structures.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2020-09-23T14:15:00Z'
                },
                {
                  id: 'file_2020_fall_computerscience101_004',
                  name: 'Code_Examples.txt',
                  mimeType: 'text/plain',
                  size: 256000,
                  createdTime: '2020-10-02T11:00:00Z'
                },
                {
                  id: 'file_2020_fall_computerscience101_005',
                  name: 'Project_Requirements.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2020-10-10T10:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_fall_psychology101',
              name: 'Psychology 101',
              files: [
                {
                  id: 'file_2020_fall_psychology101_001',
                  name: 'Introduction_to_Psychology.pdf',
                  mimeType: 'application/pdf',
                  size: 3932160,
                  createdTime: '2020-09-08T11:00:00Z'
                },
                {
                  id: 'file_2020_fall_psychology101_002',
                  name: 'Brain_Anatomy.png',
                  mimeType: 'image/png',
                  size: 2621440,
                  createdTime: '2020-09-15T13:30:00Z'
                },
                {
                  id: 'file_2020_fall_psychology101_003',
                  name: 'Research_Methods.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-09-22T10:15:00Z'
                }
              ]
            }
          ]
        },
        {
          id: 'sem_2020_spring',
          name: 'Spring 2020',
          subjects: [
            {
              id: 'subj_2020_spring_math102',
              name: 'Mathematics 102',
              files: [
                {
                  id: 'file_2020_spring_math102_001',
                  name: 'Linear_Algebra.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2020-01-15T10:00:00Z'
                },
                {
                  id: 'file_2020_spring_math102_002',
                  name: 'Matrix_Operations.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2020-01-22T14:30:00Z'
                },
                {
                  id: 'file_2020_spring_math102_003',
                  name: 'Homework_Solutions.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 640000,
                  createdTime: '2020-02-05T11:15:00Z'
                },
                {
                  id: 'file_2020_spring_math102_004',
                  name: 'Final_Exam_Review.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2020-04-20T09:45:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_spring_physics102',
              name: 'Physics 102',
              files: [
                {
                  id: 'file_2020_spring_physics102_001',
                  name: 'Electricity_and_Magnetism.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2020-01-20T13:00:00Z'
                },
                {
                  id: 'file_2020_spring_physics102_002',
                  name: 'Circuit_Diagrams.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2020-02-10T15:30:00Z'
                },
                {
                  id: 'file_2020_spring_physics102_003',
                  name: 'Lab_Procedures.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-02-18T10:00:00Z'
                },
                {
                  id: 'file_2020_spring_physics102_004',
                  name: 'Wave_Properties.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2020-03-15T12:30:00Z'
                },
                {
                  id: 'file_2020_spring_physics102_005',
                  name: 'Optics_Notes.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2020-04-01T14:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_spring_english102',
              name: 'English 102',
              files: [
                {
                  id: 'file_2020_spring_english102_001',
                  name: 'Shakespeare_Analysis.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2020-01-25T11:00:00Z'
                },
                {
                  id: 'file_2020_spring_english102_002',
                  name: 'Poetry_Techniques.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-02-08T13:45:00Z'
                },
                {
                  id: 'file_2020_spring_english102_003',
                  name: 'Novel_Summaries.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2020-03-05T10:30:00Z'
                },
                {
                  id: 'file_2020_spring_english102_004',
                  name: 'Essay_Rubric.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 256000,
                  createdTime: '2020-03-20T09:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_spring_chemistry102',
              name: 'Chemistry 102',
              files: [
                {
                  id: 'file_2020_spring_chemistry102_001',
                  name: 'Organic_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2020-01-18T12:00:00Z'
                },
                {
                  id: 'file_2020_spring_chemistry102_002',
                  name: 'Reaction_Mechanisms.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2020-02-12T14:30:00Z'
                },
                {
                  id: 'file_2020_spring_chemistry102_003',
                  name: 'Synthesis_Examples.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2020-03-01T11:00:00Z'
                },
                {
                  id: 'file_2020_spring_chemistry102_004',
                  name: 'Lab_Report_Examples.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 640000,
                  createdTime: '2020-03-25T10:45:00Z'
                },
                {
                  id: 'file_2020_spring_chemistry102_005',
                  name: 'Exam_Questions.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2020-04-15T13:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_spring_history102',
              name: 'History 102',
              files: [
                {
                  id: 'file_2020_spring_history102_001',
                  name: 'Medieval_Period.pdf',
                  mimeType: 'application/pdf',
                  size: 3932160,
                  createdTime: '2020-01-28T10:30:00Z'
                },
                {
                  id: 'file_2020_spring_history102_002',
                  name: 'Historical_Maps.png',
                  mimeType: 'image/png',
                  size: 2621440,
                  createdTime: '2020-02-20T14:00:00Z'
                },
                {
                  id: 'file_2020_spring_history102_003',
                  name: 'Document_Analysis.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-03-10T11:30:00Z'
                },
                {
                  id: 'file_2020_spring_history102_004',
                  name: 'Primary_Sources.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2020-04-05T09:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2020_spring_biology102',
              name: 'Biology 102',
              files: [
                {
                  id: 'file_2020_spring_biology102_001',
                  name: 'Ecology_Principles.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2020-01-30T13:15:00Z'
                },
                {
                  id: 'file_2020_spring_biology102_002',
                  name: 'Food_Web_Diagrams.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2020-02-25T15:45:00Z'
                },
                {
                  id: 'file_2020_spring_biology102_003',
                  name: 'Biodiversity_Notes.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2020-03-18T10:30:00Z'
                },
                {
                  id: 'file_2020_spring_biology102_004',
                  name: 'Conservation_Strategies.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2020-04-10T12:00:00Z'
                },
                {
                  id: 'file_2020_spring_biology102_005',
                  name: 'Lab_Data_Analysis.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2020-04-22T14:30:00Z'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'year_2021',
      name: '2021',
      semesters: [
        {
          id: 'sem_2021_fall',
          name: 'Fall 2021',
          subjects: [
            {
              id: 'subj_2021_fall_math201',
              name: 'Mathematics 201',
              files: [
                {
                  id: 'file_2021_fall_math201_001',
                  name: 'Multivariable_Calculus.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2021-09-01T10:00:00Z'
                },
                {
                  id: 'file_2021_fall_math201_002',
                  name: 'Partial_Derivatives.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2021-09-08T13:30:00Z'
                },
                {
                  id: 'file_2021_fall_math201_003',
                  name: 'Vector_Calculus.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 640000,
                  createdTime: '2021-09-15T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_fall_physics201',
              name: 'Physics 201',
              files: [
                {
                  id: 'file_2021_fall_physics201_001',
                  name: 'Thermodynamics.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2021-09-02T12:30:00Z'
                },
                {
                  id: 'file_2021_fall_physics201_002',
                  name: 'Heat_Transfer.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-09-09T14:15:00Z'
                },
                {
                  id: 'file_2021_fall_physics201_003',
                  name: 'Entropy_Diagrams.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2021-09-16T10:45:00Z'
                },
                {
                  id: 'file_2021_fall_physics201_004',
                  name: 'Problem_Set.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-09-23T09:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_fall_computerscience201',
              name: 'Computer Science 201',
              files: [
                {
                  id: 'file_2021_fall_computerscience201_001',
                  name: 'Object_Oriented_Programming.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2021-09-03T11:00:00Z'
                },
                {
                  id: 'file_2021_fall_computerscience201_002',
                  name: 'Design_Patterns.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-09-10T13:45:00Z'
                },
                {
                  id: 'file_2021_fall_computerscience201_003',
                  name: 'Code_Examples.txt',
                  mimeType: 'text/plain',
                  size: 384000,
                  createdTime: '2021-09-17T10:30:00Z'
                },
                {
                  id: 'file_2021_fall_computerscience201_004',
                  name: 'Project_Specification.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-09-24T14:00:00Z'
                },
                {
                  id: 'file_2021_fall_computerscience201_005',
                  name: 'UML_Diagrams.png',
                  mimeType: 'image/png',
                  size: 1048576,
                  createdTime: '2021-10-01T11:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_fall_chemistry201',
              name: 'Chemistry 201',
              files: [
                {
                  id: 'file_2021_fall_chemistry201_001',
                  name: 'Biochemistry_Basics.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2021-09-04T12:00:00Z'
                },
                {
                  id: 'file_2021_fall_chemistry201_002',
                  name: 'Protein_Structure.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2021-09-11T14:30:00Z'
                },
                {
                  id: 'file_2021_fall_chemistry201_003',
                  name: 'Enzyme_Kinetics.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-09-18T11:00:00Z'
                },
                {
                  id: 'file_2021_fall_chemistry201_004',
                  name: 'Lab_Procedures.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-09-25T10:15:00Z'
                },
                {
                  id: 'file_2021_fall_chemistry201_005',
                  name: 'Metabolic_Pathways.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2021-10-02T13:45:00Z'
                },
                {
                  id: 'file_2021_fall_chemistry201_006',
                  name: 'Exam_Review.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 640000,
                  createdTime: '2021-10-20T09:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_fall_biology201',
              name: 'Biology 201',
              files: [
                {
                  id: 'file_2021_fall_biology201_001',
                  name: 'Molecular_Biology.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2021-09-05T13:00:00Z'
                },
                {
                  id: 'file_2021_fall_biology201_002',
                  name: 'DNA_Replication.png',
                  mimeType: 'image/png',
                  size: 2359296,
                  createdTime: '2021-09-12T15:30:00Z'
                },
                {
                  id: 'file_2021_fall_biology201_003',
                  name: 'Gene_Expression.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2021-09-19T11:45:00Z'
                },
                {
                  id: 'file_2021_fall_biology201_004',
                  name: 'Genetic_Engineering.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-09-26T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_fall_english201',
              name: 'English 201',
              files: [
                {
                  id: 'file_2021_fall_english201_001',
                  name: 'Modern_Literature.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2021-09-06T10:30:00Z'
                },
                {
                  id: 'file_2021_fall_english201_002',
                  name: 'Literary_Criticism.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-09-13T12:15:00Z'
                },
                {
                  id: 'file_2021_fall_english201_003',
                  name: 'Author_Biographies.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-09-20T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_fall_history201',
              name: 'History 201',
              files: [
                {
                  id: 'file_2021_fall_history201_001',
                  name: 'Modern_History.pdf',
                  mimeType: 'application/pdf',
                  size: 3932160,
                  createdTime: '2021-09-07T11:00:00Z'
                },
                {
                  id: 'file_2021_fall_history201_002',
                  name: 'World_War_II.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2021-09-14T13:30:00Z'
                },
                {
                  id: 'file_2021_fall_history201_003',
                  name: 'Historical_Photos.png',
                  mimeType: 'image/png',
                  size: 3145728,
                  createdTime: '2021-09-21T15:15:00Z'
                },
                {
                  id: 'file_2021_fall_history201_004',
                  name: 'Research_Guide.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2021-09-28T10:45:00Z'
                },
                {
                  id: 'file_2021_fall_history201_005',
                  name: 'Cold_War_Timeline.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2021-10-05T12:30:00Z'
                }
              ]
            }
          ]
        },
        {
          id: 'sem_2021_spring',
          name: 'Spring 2021',
          subjects: [
            {
              id: 'subj_2021_spring_math202',
              name: 'Mathematics 202',
              files: [
                {
                  id: 'file_2021_spring_math202_001',
                  name: 'Differential_Equations.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2021-01-15T10:00:00Z'
                },
                {
                  id: 'file_2021_spring_math202_002',
                  name: 'Solution_Methods.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-01-22T13:45:00Z'
                },
                {
                  id: 'file_2021_spring_math202_003',
                  name: 'Applications.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-02-05T11:30:00Z'
                },
                {
                  id: 'file_2021_spring_math202_004',
                  name: 'Problem_Solutions.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2021-03-15T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_spring_physics202',
              name: 'Physics 202',
              files: [
                {
                  id: 'file_2021_spring_physics202_001',
                  name: 'Modern_Physics.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2021-01-18T12:00:00Z'
                },
                {
                  id: 'file_2021_spring_physics202_002',
                  name: 'Quantum_Mechanics.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2021-01-25T14:30:00Z'
                },
                {
                  id: 'file_2021_spring_physics202_003',
                  name: 'Atomic_Structure.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2021-02-08T11:15:00Z'
                },
                {
                  id: 'file_2021_spring_physics202_004',
                  name: 'Relativity_Notes.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-02-22T10:00:00Z'
                },
                {
                  id: 'file_2021_spring_physics202_005',
                  name: 'Lab_Experiments.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2021-03-20T13:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_spring_computerscience202',
              name: 'Computer Science 202',
              files: [
                {
                  id: 'file_2021_spring_computerscience202_001',
                  name: 'Database_Design.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2021-01-20T11:00:00Z'
                },
                {
                  id: 'file_2021_spring_computerscience202_002',
                  name: 'SQL_Queries.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-01-27T13:30:00Z'
                },
                {
                  id: 'file_2021_spring_computerscience202_003',
                  name: 'ER_Diagrams.png',
                  mimeType: 'image/png',
                  size: 1048576,
                  createdTime: '2021-02-10T10:45:00Z'
                },
                {
                  id: 'file_2021_spring_computerscience202_004',
                  name: 'Normalization.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2021-02-24T14:15:00Z'
                },
                {
                  id: 'file_2021_spring_computerscience202_005',
                  name: 'Project_Requirements.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2021-03-25T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_spring_chemistry202',
              name: 'Chemistry 202',
              files: [
                {
                  id: 'file_2021_spring_chemistry202_001',
                  name: 'Analytical_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2021-01-17T12:30:00Z'
                },
                {
                  id: 'file_2021_spring_chemistry202_002',
                  name: 'Spectroscopy.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-01-24T14:00:00Z'
                },
                {
                  id: 'file_2021_spring_chemistry202_003',
                  name: 'Chromatography.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2021-02-07T11:30:00Z'
                },
                {
                  id: 'file_2021_spring_chemistry202_004',
                  name: 'Lab_Techniques.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-02-21T10:15:00Z'
                },
                {
                  id: 'file_2021_spring_chemistry202_005',
                  name: 'Data_Analysis.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2021-03-18T13:45:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_spring_biology202',
              name: 'Biology 202',
              files: [
                {
                  id: 'file_2021_spring_biology202_001',
                  name: 'Cell_Biology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2021-01-19T13:00:00Z'
                },
                {
                  id: 'file_2021_spring_biology202_002',
                  name: 'Organelles.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2021-01-26T15:30:00Z'
                },
                {
                  id: 'file_2021_spring_biology202_003',
                  name: 'Cell_Signaling.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2021-02-09T11:00:00Z'
                },
                {
                  id: 'file_2021_spring_biology202_004',
                  name: 'Microscopy_Techniques.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-02-23T10:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2021_spring_english202',
              name: 'English 202',
              files: [
                {
                  id: 'file_2021_spring_english202_001',
                  name: 'Contemporary_Fiction.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2021-01-21T10:30:00Z'
                },
                {
                  id: 'file_2021_spring_english202_002',
                  name: 'Writing_Techniques.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2021-01-28T12:00:00Z'
                },
                {
                  id: 'file_2021_spring_english202_003',
                  name: 'Book_Reviews.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2021-02-11T14:30:00Z'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'year_2022',
      name: '2022',
      semesters: [
        {
          id: 'sem_2022_fall',
          name: 'Fall 2022',
          subjects: [
            {
              id: 'subj_2022_fall_math301',
              name: 'Mathematics 301',
              files: [
                {
                  id: 'file_2022_fall_math301_001',
                  name: 'Abstract_Algebra.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2022-09-01T10:00:00Z'
                },
                {
                  id: 'file_2022_fall_math301_002',
                  name: 'Group_Theory.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2022-09-08T13:30:00Z'
                },
                {
                  id: 'file_2022_fall_math301_003',
                  name: 'Ring_Theory.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-09-15T11:00:00Z'
                },
                {
                  id: 'file_2022_fall_math301_004',
                  name: 'Field_Extensions.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-09-22T14:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_fall_physics301',
              name: 'Physics 301',
              files: [
                {
                  id: 'file_2022_fall_physics301_001',
                  name: 'Classical_Mechanics.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2022-09-02T12:00:00Z'
                },
                {
                  id: 'file_2022_fall_physics301_002',
                  name: 'Lagrangian_Mechanics.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2022-09-09T14:30:00Z'
                },
                {
                  id: 'file_2022_fall_physics301_003',
                  name: 'Hamiltonian_Mechanics.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2022-09-16T11:15:00Z'
                },
                {
                  id: 'file_2022_fall_physics301_004',
                  name: 'Mechanics_Problems.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-09-23T10:00:00Z'
                },
                {
                  id: 'file_2022_fall_physics301_005',
                  name: 'Solutions.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2022-10-01T13:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_fall_computerscience301',
              name: 'Computer Science 301',
              files: [
                {
                  id: 'file_2022_fall_computerscience301_001',
                  name: 'Algorithms.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2022-09-03T11:00:00Z'
                },
                {
                  id: 'file_2022_fall_computerscience301_002',
                  name: 'Sorting_Algorithms.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-09-10T13:45:00Z'
                },
                {
                  id: 'file_2022_fall_computerscience301_003',
                  name: 'Graph_Algorithms.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-09-17T10:30:00Z'
                },
                {
                  id: 'file_2022_fall_computerscience301_004',
                  name: 'Code_Examples.txt',
                  mimeType: 'text/plain',
                  size: 512000,
                  createdTime: '2022-09-24T14:00:00Z'
                },
                {
                  id: 'file_2022_fall_computerscience301_005',
                  name: 'Complexity_Analysis.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2022-10-02T11:15:00Z'
                },
                {
                  id: 'file_2022_fall_computerscience301_006',
                  name: 'Project_Assignment.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 256000,
                  createdTime: '2022-10-10T09:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_fall_chemistry301',
              name: 'Chemistry 301',
              files: [
                {
                  id: 'file_2022_fall_chemistry301_001',
                  name: 'Physical_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2022-09-04T12:30:00Z'
                },
                {
                  id: 'file_2022_fall_chemistry301_002',
                  name: 'Thermochemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2022-09-11T14:00:00Z'
                },
                {
                  id: 'file_2022_fall_chemistry301_003',
                  name: 'Quantum_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2022-09-18T11:30:00Z'
                },
                {
                  id: 'file_2022_fall_chemistry301_004',
                  name: 'Kinetics.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-09-25T10:15:00Z'
                },
                {
                  id: 'file_2022_fall_chemistry301_005',
                  name: 'Equilibrium.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2022-10-03T13:45:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_fall_biology301',
              name: 'Biology 301',
              files: [
                {
                  id: 'file_2022_fall_biology301_001',
                  name: 'Genetics.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2022-09-05T13:00:00Z'
                },
                {
                  id: 'file_2022_fall_biology301_002',
                  name: 'Mendelian_Genetics.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2022-09-12T15:30:00Z'
                },
                {
                  id: 'file_2022_fall_biology301_003',
                  name: 'Pedigree_Analysis.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2022-09-19T11:45:00Z'
                },
                {
                  id: 'file_2022_fall_biology301_004',
                  name: 'Population_Genetics.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-09-26T10:00:00Z'
                },
                {
                  id: 'file_2022_fall_biology301_005',
                  name: 'Lab_Protocols.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-10-04T14:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_fall_english301',
              name: 'English 301',
              files: [
                {
                  id: 'file_2022_fall_english301_001',
                  name: 'Advanced_Composition.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-09-06T10:30:00Z'
                },
                {
                  id: 'file_2022_fall_english301_002',
                  name: 'Rhetoric_and_Argumentation.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-09-13T12:15:00Z'
                },
                {
                  id: 'file_2022_fall_english301_003',
                  name: 'Essay_Examples.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2022-09-20T14:00:00Z'
                },
                {
                  id: 'file_2022_fall_english301_004',
                  name: 'Peer_Review_Guidelines.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 256000,
                  createdTime: '2022-09-27T11:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_fall_history301',
              name: 'History 301',
              files: [
                {
                  id: 'file_2022_fall_history301_001',
                  name: 'American_History.pdf',
                  mimeType: 'application/pdf',
                  size: 4194304,
                  createdTime: '2022-09-07T11:00:00Z'
                },
                {
                  id: 'file_2022_fall_history301_002',
                  name: 'Civil_War.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2022-09-14T13:30:00Z'
                },
                {
                  id: 'file_2022_fall_history301_003',
                  name: 'Reconstruction_Era.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-09-21T15:15:00Z'
                },
                {
                  id: 'file_2022_fall_history301_004',
                  name: 'Historical_Documents.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2022-09-28T10:45:00Z'
                },
                {
                  id: 'file_2022_fall_history301_005',
                  name: 'Research_Methodology.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2022-10-05T12:30:00Z'
                },
                {
                  id: 'file_2022_fall_history301_006',
                  name: 'Thesis_Guidelines.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 256000,
                  createdTime: '2022-10-12T09:15:00Z'
                }
              ]
            }
          ]
        },
        {
          id: 'sem_2022_spring',
          name: 'Spring 2022',
          subjects: [
            {
              id: 'subj_2022_spring_math302',
              name: 'Mathematics 302',
              files: [
                {
                  id: 'file_2022_spring_math302_001',
                  name: 'Real_Analysis.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2022-01-15T10:00:00Z'
                },
                {
                  id: 'file_2022_spring_math302_002',
                  name: 'Sequences_and_Series.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2022-01-22T13:45:00Z'
                },
                {
                  id: 'file_2022_spring_math302_003',
                  name: 'Continuity_and_Limits.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-02-05T11:30:00Z'
                },
                {
                  id: 'file_2022_spring_math302_004',
                  name: 'Proofs_and_Theorems.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-03-15T14:00:00Z'
                },
                {
                  id: 'file_2022_spring_math302_005',
                  name: 'Problem_Set.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2022-04-10T10:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_spring_physics302',
              name: 'Physics 302',
              files: [
                {
                  id: 'file_2022_spring_physics302_001',
                  name: 'Electromagnetism.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2022-01-18T12:00:00Z'
                },
                {
                  id: 'file_2022_spring_physics302_002',
                  name: 'Maxwell_Equations.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2022-01-25T14:30:00Z'
                },
                {
                  id: 'file_2022_spring_physics302_003',
                  name: 'Electromagnetic_Waves.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2022-02-08T11:15:00Z'
                },
                {
                  id: 'file_2022_spring_physics302_004',
                  name: 'Applications.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-02-22T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_spring_computerscience302',
              name: 'Computer Science 302',
              files: [
                {
                  id: 'file_2022_spring_computerscience302_001',
                  name: 'Web_Development.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2022-01-20T11:00:00Z'
                },
                {
                  id: 'file_2022_spring_computerscience302_002',
                  name: 'HTML_CSS_JavaScript.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-01-27T13:30:00Z'
                },
                {
                  id: 'file_2022_spring_computerscience302_003',
                  name: 'Frontend_Frameworks.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-02-10T10:45:00Z'
                },
                {
                  id: 'file_2022_spring_computerscience302_004',
                  name: 'Backend_Development.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2022-02-24T14:15:00Z'
                },
                {
                  id: 'file_2022_spring_computerscience302_005',
                  name: 'Project_Specification.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2022-03-25T11:00:00Z'
                },
                {
                  id: 'file_2022_spring_computerscience302_006',
                  name: 'Code_Review_Guidelines.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 256000,
                  createdTime: '2022-04-15T09:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_spring_chemistry302',
              name: 'Chemistry 302',
              files: [
                {
                  id: 'file_2022_spring_chemistry302_001',
                  name: 'Inorganic_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2022-01-17T12:30:00Z'
                },
                {
                  id: 'file_2022_spring_chemistry302_002',
                  name: 'Coordination_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-01-24T14:00:00Z'
                },
                {
                  id: 'file_2022_spring_chemistry302_003',
                  name: 'Crystal_Structures.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2022-02-07T11:30:00Z'
                },
                {
                  id: 'file_2022_spring_chemistry302_004',
                  name: 'Synthesis_Methods.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-02-21T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2022_spring_biology302',
              name: 'Biology 302',
              files: [
                {
                  id: 'file_2022_spring_biology302_001',
                  name: 'Physiology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2022-01-19T13:00:00Z'
                },
                {
                  id: 'file_2022_spring_biology302_002',
                  name: 'Organ_Systems.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2022-01-26T15:30:00Z'
                },
                {
                  id: 'file_2022_spring_biology302_003',
                  name: 'Homeostasis.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2022-02-09T11:00:00Z'
                },
                {
                  id: 'file_2022_spring_biology302_004',
                  name: 'Nervous_System.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2022-02-23T10:30:00Z'
                },
                {
                  id: 'file_2022_spring_biology302_005',
                  name: 'Endocrine_System.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2022-03-20T13:45:00Z'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'year_2023',
      name: '2023',
      semesters: [
        {
          id: 'sem_2023_fall',
          name: 'Fall 2023',
          subjects: [
            {
              id: 'subj_2023_fall_math401',
              name: 'Mathematics 401',
              files: [
                {
                  id: 'file_2023_fall_math401_001',
                  name: 'Topology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2023-09-01T10:00:00Z'
                },
                {
                  id: 'file_2023_fall_math401_002',
                  name: 'Metric_Spaces.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-09-08T13:30:00Z'
                },
                {
                  id: 'file_2023_fall_math401_003',
                  name: 'Continuity_in_Topology.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-09-15T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_fall_physics401',
              name: 'Physics 401',
              files: [
                {
                  id: 'file_2023_fall_physics401_001',
                  name: 'Quantum_Field_Theory.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2023-09-02T12:00:00Z'
                },
                {
                  id: 'file_2023_fall_physics401_002',
                  name: 'Particle_Physics.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2023-09-09T14:30:00Z'
                },
                {
                  id: 'file_2023_fall_physics401_003',
                  name: 'Standard_Model.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2023-09-16T11:15:00Z'
                },
                {
                  id: 'file_2023_fall_physics401_004',
                  name: 'Advanced_Topics.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-09-23T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_fall_computerscience401',
              name: 'Computer Science 401',
              files: [
                {
                  id: 'file_2023_fall_computerscience401_001',
                  name: 'Machine_Learning.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2023-09-03T11:00:00Z'
                },
                {
                  id: 'file_2023_fall_computerscience401_002',
                  name: 'Neural_Networks.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-09-10T13:45:00Z'
                },
                {
                  id: 'file_2023_fall_computerscience401_003',
                  name: 'Deep_Learning.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2023-09-17T10:30:00Z'
                },
                {
                  id: 'file_2023_fall_computerscience401_004',
                  name: 'Python_Code.txt',
                  mimeType: 'text/plain',
                  size: 512000,
                  createdTime: '2023-09-24T14:00:00Z'
                },
                {
                  id: 'file_2023_fall_computerscience401_005',
                  name: 'Project_Guidelines.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2023-10-02T11:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_fall_chemistry401',
              name: 'Chemistry 401',
              files: [
                {
                  id: 'file_2023_fall_chemistry401_001',
                  name: 'Advanced_Organic_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2023-09-04T12:30:00Z'
                },
                {
                  id: 'file_2023_fall_chemistry401_002',
                  name: 'Retrosynthesis.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-09-11T14:00:00Z'
                },
                {
                  id: 'file_2023_fall_chemistry401_003',
                  name: 'Reaction_Mechanisms.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2023-09-18T11:30:00Z'
                },
                {
                  id: 'file_2023_fall_chemistry401_004',
                  name: 'Synthesis_Planning.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-09-25T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_fall_biology401',
              name: 'Biology 401',
              files: [
                {
                  id: 'file_2023_fall_biology401_001',
                  name: 'Developmental_Biology.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2023-09-05T13:00:00Z'
                },
                {
                  id: 'file_2023_fall_biology401_002',
                  name: 'Embryogenesis.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-09-12T15:30:00Z'
                },
                {
                  id: 'file_2023_fall_biology401_003',
                  name: 'Developmental_Stages.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2023-09-19T11:45:00Z'
                },
                {
                  id: 'file_2023_fall_biology401_004',
                  name: 'Gene_Regulation.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2023-09-26T10:00:00Z'
                },
                {
                  id: 'file_2023_fall_biology401_005',
                  name: 'Research_Papers.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-10-04T14:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_fall_english401',
              name: 'English 401',
              files: [
                {
                  id: 'file_2023_fall_english401_001',
                  name: 'Literary_Theory.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-09-06T10:30:00Z'
                },
                {
                  id: 'file_2023_fall_english401_002',
                  name: 'Critical_Analysis.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-09-13T12:15:00Z'
                },
                {
                  id: 'file_2023_fall_english401_003',
                  name: 'Semiotics.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2023-09-20T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_fall_history401',
              name: 'History 401',
              files: [
                {
                  id: 'file_2023_fall_history401_001',
                  name: 'World_History.pdf',
                  mimeType: 'application/pdf',
                  size: 4194304,
                  createdTime: '2023-09-07T11:00:00Z'
                },
                {
                  id: 'file_2023_fall_history401_002',
                  name: 'Global_Perspectives.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2023-09-14T13:30:00Z'
                },
                {
                  id: 'file_2023_fall_history401_003',
                  name: 'Historiography.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2023-09-21T15:15:00Z'
                },
                {
                  id: 'file_2023_fall_history401_004',
                  name: 'Primary_Source_Analysis.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2023-09-28T10:45:00Z'
                }
              ]
            }
          ]
        },
        {
          id: 'sem_2023_spring',
          name: 'Spring 2023',
          subjects: [
            {
              id: 'subj_2023_spring_math402',
              name: 'Mathematics 402',
              files: [
                {
                  id: 'file_2023_spring_math402_001',
                  name: 'Functional_Analysis.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2023-01-15T10:00:00Z'
                },
                {
                  id: 'file_2023_spring_math402_002',
                  name: 'Hilbert_Spaces.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-01-22T13:45:00Z'
                },
                {
                  id: 'file_2023_spring_math402_003',
                  name: 'Operators.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-02-05T11:30:00Z'
                },
                {
                  id: 'file_2023_spring_math402_004',
                  name: 'Applications.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2023-03-15T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_spring_physics402',
              name: 'Physics 402',
              files: [
                {
                  id: 'file_2023_spring_physics402_001',
                  name: 'General_Relativity.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2023-01-18T12:00:00Z'
                },
                {
                  id: 'file_2023_spring_physics402_002',
                  name: 'Spacetime.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2023-01-25T14:30:00Z'
                },
                {
                  id: 'file_2023_spring_physics402_003',
                  name: 'Gravity_Diagrams.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2023-02-08T11:15:00Z'
                },
                {
                  id: 'file_2023_spring_physics402_004',
                  name: 'Black_Holes.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-02-22T10:00:00Z'
                },
                {
                  id: 'file_2023_spring_physics402_005',
                  name: 'Cosmology.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2023-03-20T13:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_spring_computerscience402',
              name: 'Computer Science 402',
              files: [
                {
                  id: 'file_2023_spring_computerscience402_001',
                  name: 'Artificial_Intelligence.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2023-01-20T11:00:00Z'
                },
                {
                  id: 'file_2023_spring_computerscience402_002',
                  name: 'Natural_Language_Processing.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2023-01-27T13:30:00Z'
                },
                {
                  id: 'file_2023_spring_computerscience402_003',
                  name: 'Computer_Vision.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2023-02-10T10:45:00Z'
                },
                {
                  id: 'file_2023_spring_computerscience402_004',
                  name: 'Reinforcement_Learning.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-02-24T14:15:00Z'
                },
                {
                  id: 'file_2023_spring_computerscience402_005',
                  name: 'Project_Ideas.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2023-03-25T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_spring_chemistry402',
              name: 'Chemistry 402',
              files: [
                {
                  id: 'file_2023_spring_chemistry402_001',
                  name: 'Polymer_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2023-01-17T12:30:00Z'
                },
                {
                  id: 'file_2023_spring_chemistry402_002',
                  name: 'Polymerization.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2023-01-24T14:00:00Z'
                },
                {
                  id: 'file_2023_spring_chemistry402_003',
                  name: 'Polymer_Structures.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2023-02-07T11:30:00Z'
                },
                {
                  id: 'file_2023_spring_chemistry402_004',
                  name: 'Applications.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-02-21T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2023_spring_biology402',
              name: 'Biology 402',
              files: [
                {
                  id: 'file_2023_spring_biology402_001',
                  name: 'Neurobiology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2023-01-19T13:00:00Z'
                },
                {
                  id: 'file_2023_spring_biology402_002',
                  name: 'Synaptic_Plasticity.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2023-01-26T15:30:00Z'
                },
                {
                  id: 'file_2023_spring_biology402_003',
                  name: 'Neural_Circuits.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2023-02-09T11:00:00Z'
                },
                {
                  id: 'file_2023_spring_biology402_004',
                  name: 'Brain_Imaging.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2023-02-23T10:30:00Z'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'year_2024',
      name: '2024',
      semesters: [
        {
          id: 'sem_2024_fall',
          name: 'Fall 2024',
          subjects: [
            {
              id: 'subj_2024_fall_math501',
              name: 'Mathematics 501',
              files: [
                {
                  id: 'file_2024_fall_math501_001',
                  name: 'Category_Theory.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2024-09-01T10:00:00Z'
                },
                {
                  id: 'file_2024_fall_math501_002',
                  name: 'Functors.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-09-08T13:30:00Z'
                },
                {
                  id: 'file_2024_fall_math501_003',
                  name: 'Natural_Transformations.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-09-15T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_fall_physics501',
              name: 'Physics 501',
              files: [
                {
                  id: 'file_2024_fall_physics501_001',
                  name: 'String_Theory.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2024-09-02T12:00:00Z'
                },
                {
                  id: 'file_2024_fall_physics501_002',
                  name: 'Superstring_Theory.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2024-09-09T14:30:00Z'
                },
                {
                  id: 'file_2024_fall_physics501_003',
                  name: 'Compactification.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2024-09-16T11:15:00Z'
                },
                {
                  id: 'file_2024_fall_physics501_004',
                  name: 'M_Theory.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-09-23T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_fall_computerscience501',
              name: 'Computer Science 501',
              files: [
                {
                  id: 'file_2024_fall_computerscience501_001',
                  name: 'Quantum_Computing.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2024-09-03T11:00:00Z'
                },
                {
                  id: 'file_2024_fall_computerscience501_002',
                  name: 'Quantum_Algorithms.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-09-10T13:45:00Z'
                },
                {
                  id: 'file_2024_fall_computerscience501_003',
                  name: 'Quantum_Gates.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2024-09-17T10:30:00Z'
                },
                {
                  id: 'file_2024_fall_computerscience501_004',
                  name: 'Quantum_Code.txt',
                  mimeType: 'text/plain',
                  size: 512000,
                  createdTime: '2024-09-24T14:00:00Z'
                },
                {
                  id: 'file_2024_fall_computerscience501_005',
                  name: 'Research_Topics.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2024-10-02T11:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_fall_chemistry501',
              name: 'Chemistry 501',
              files: [
                {
                  id: 'file_2024_fall_chemistry501_001',
                  name: 'Computational_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2024-09-04T12:30:00Z'
                },
                {
                  id: 'file_2024_fall_chemistry501_002',
                  name: 'Molecular_Modeling.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-09-11T14:00:00Z'
                },
                {
                  id: 'file_2024_fall_chemistry501_003',
                  name: 'DFT_Methods.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2024-09-18T11:30:00Z'
                },
                {
                  id: 'file_2024_fall_chemistry501_004',
                  name: 'Software_Tools.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-09-25T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_fall_biology501',
              name: 'Biology 501',
              files: [
                {
                  id: 'file_2024_fall_biology501_001',
                  name: 'Systems_Biology.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2024-09-05T13:00:00Z'
                },
                {
                  id: 'file_2024_fall_biology501_002',
                  name: 'Network_Analysis.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-09-12T15:30:00Z'
                },
                {
                  id: 'file_2024_fall_biology501_003',
                  name: 'Biological_Networks.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2024-09-19T11:45:00Z'
                },
                {
                  id: 'file_2024_fall_biology501_004',
                  name: 'Computational_Methods.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2024-09-26T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_fall_english501',
              name: 'English 501',
              files: [
                {
                  id: 'file_2024_fall_english501_001',
                  name: 'Postmodern_Literature.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-09-06T10:30:00Z'
                },
                {
                  id: 'file_2024_fall_english501_002',
                  name: 'Deconstruction.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-09-13T12:15:00Z'
                },
                {
                  id: 'file_2024_fall_english501_003',
                  name: 'Metafiction.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2024-09-20T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_fall_history501',
              name: 'History 501',
              files: [
                {
                  id: 'file_2024_fall_history501_001',
                  name: 'Digital_History.pdf',
                  mimeType: 'application/pdf',
                  size: 4194304,
                  createdTime: '2024-09-07T11:00:00Z'
                },
                {
                  id: 'file_2024_fall_history501_002',
                  name: 'Archives_and_Data.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2024-09-14T13:30:00Z'
                },
                {
                  id: 'file_2024_fall_history501_003',
                  name: 'Oral_History.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2024-09-21T15:15:00Z'
                },
                {
                  id: 'file_2024_fall_history501_004',
                  name: 'Research_Methods.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2024-09-28T10:45:00Z'
                },
                {
                  id: 'file_2024_fall_history501_005',
                  name: 'Digital_Tools.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2024-10-05T12:30:00Z'
                }
              ]
            }
          ]
        },
        {
          id: 'sem_2024_spring',
          name: 'Spring 2024',
          subjects: [
            {
              id: 'subj_2024_spring_math502',
              name: 'Mathematics 502',
              files: [
                {
                  id: 'file_2024_spring_math502_001',
                  name: 'Homological_Algebra.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2024-01-15T10:00:00Z'
                },
                {
                  id: 'file_2024_spring_math502_002',
                  name: 'Cohomology.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-01-22T13:45:00Z'
                },
                {
                  id: 'file_2024_spring_math502_003',
                  name: 'Derived_Functors.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-02-05T11:30:00Z'
                },
                {
                  id: 'file_2024_spring_math502_004',
                  name: 'Applications.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2024-03-15T14:00:00Z'
                },
                {
                  id: 'file_2024_spring_math502_005',
                  name: 'Problem_Set.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2024-04-10T10:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_spring_physics502',
              name: 'Physics 502',
              files: [
                {
                  id: 'file_2024_spring_physics502_001',
                  name: 'Loop_Quantum_Gravity.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2024-01-18T12:00:00Z'
                },
                {
                  id: 'file_2024_spring_physics502_002',
                  name: 'Spin_Networks.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2024-01-25T14:30:00Z'
                },
                {
                  id: 'file_2024_spring_physics502_003',
                  name: 'Quantum_Geometry.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2024-02-08T11:15:00Z'
                },
                {
                  id: 'file_2024_spring_physics502_004',
                  name: 'Canonical_Formulation.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-02-22T10:00:00Z'
                },
                {
                  id: 'file_2024_spring_physics502_005',
                  name: 'Research_Directions.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2024-03-20T13:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_spring_computerscience502',
              name: 'Computer Science 502',
              files: [
                {
                  id: 'file_2024_spring_computerscience502_001',
                  name: 'Blockchain_Technology.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2024-01-20T11:00:00Z'
                },
                {
                  id: 'file_2024_spring_computerscience502_002',
                  name: 'Cryptography.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2024-01-27T13:30:00Z'
                },
                {
                  id: 'file_2024_spring_computerscience502_003',
                  name: 'Smart_Contracts.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2024-02-10T10:45:00Z'
                },
                {
                  id: 'file_2024_spring_computerscience502_004',
                  name: 'Consensus_Mechanisms.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-02-24T14:15:00Z'
                },
                {
                  id: 'file_2024_spring_computerscience502_005',
                  name: 'Project_Ideas.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2024-03-25T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_spring_chemistry502',
              name: 'Chemistry 502',
              files: [
                {
                  id: 'file_2024_spring_chemistry502_001',
                  name: 'Green_Chemistry.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2024-01-17T12:30:00Z'
                },
                {
                  id: 'file_2024_spring_chemistry502_002',
                  name: 'Sustainable_Synthesis.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2024-01-24T14:00:00Z'
                },
                {
                  id: 'file_2024_spring_chemistry502_003',
                  name: 'Catalysis.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2024-02-07T11:30:00Z'
                },
                {
                  id: 'file_2024_spring_chemistry502_004',
                  name: 'Environmental_Impact.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-02-21T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2024_spring_biology502',
              name: 'Biology 502',
              files: [
                {
                  id: 'file_2024_spring_biology502_001',
                  name: 'Synthetic_Biology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2024-01-19T13:00:00Z'
                },
                {
                  id: 'file_2024_spring_biology502_002',
                  name: 'Genetic_Circuits.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2024-01-26T15:30:00Z'
                },
                {
                  id: 'file_2024_spring_biology502_003',
                  name: 'Bioengineering.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2024-02-09T11:00:00Z'
                },
                {
                  id: 'file_2024_spring_biology502_004',
                  name: 'Applications.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2024-02-23T10:30:00Z'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'year_2025',
      name: '2025',
      semesters: [
        {
          id: 'sem_2025_fall',
          name: 'Fall 2025',
          subjects: [
            {
              id: 'subj_2025_fall_math601',
              name: 'Mathematics 601',
              files: [
                {
                  id: 'file_2025_fall_math601_001',
                  name: 'Algebraic_Geometry.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2025-09-01T10:00:00Z'
                },
                {
                  id: 'file_2025_fall_math601_002',
                  name: 'Schemes.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-09-08T13:30:00Z'
                },
                {
                  id: 'file_2025_fall_math601_003',
                  name: 'Varieties.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-09-15T11:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_fall_physics601',
              name: 'Physics 601',
              files: [
                {
                  id: 'file_2025_fall_physics601_001',
                  name: 'Supersymmetry.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2025-09-02T12:00:00Z'
                },
                {
                  id: 'file_2025_fall_physics601_002',
                  name: 'SUSY_Algebra.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2025-09-09T14:30:00Z'
                },
                {
                  id: 'file_2025_fall_physics601_003',
                  name: 'Supersymmetric_Theories.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2025-09-16T11:15:00Z'
                },
                {
                  id: 'file_2025_fall_physics601_004',
                  name: 'Applications.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-09-23T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_fall_computerscience601',
              name: 'Computer Science 601',
              files: [
                {
                  id: 'file_2025_fall_computerscience601_001',
                  name: 'Advanced_AI.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2025-09-03T11:00:00Z'
                },
                {
                  id: 'file_2025_fall_computerscience601_002',
                  name: 'AGI_Research.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-09-10T13:45:00Z'
                },
                {
                  id: 'file_2025_fall_computerscience601_003',
                  name: 'Multimodal_Learning.pdf',
                  mimeType: 'application/pdf',
                  size: 2097152,
                  createdTime: '2025-09-17T10:30:00Z'
                },
                {
                  id: 'file_2025_fall_computerscience601_004',
                  name: 'Research_Code.txt',
                  mimeType: 'text/plain',
                  size: 512000,
                  createdTime: '2025-09-24T14:00:00Z'
                },
                {
                  id: 'file_2025_fall_computerscience601_005',
                  name: 'Thesis_Topics.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2025-10-02T11:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_fall_chemistry601',
              name: 'Chemistry 601',
              files: [
                {
                  id: 'file_2025_fall_chemistry601_001',
                  name: 'Nanotechnology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2025-09-04T12:30:00Z'
                },
                {
                  id: 'file_2025_fall_chemistry601_002',
                  name: 'Nanoparticles.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-09-11T14:00:00Z'
                },
                {
                  id: 'file_2025_fall_chemistry601_003',
                  name: 'Nanomaterials.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2025-09-18T11:30:00Z'
                },
                {
                  id: 'file_2025_fall_chemistry601_004',
                  name: 'Characterization.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-09-25T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_fall_biology601',
              name: 'Biology 601',
              files: [
                {
                  id: 'file_2025_fall_biology601_001',
                  name: 'Precision_Medicine.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2025-09-05T13:00:00Z'
                },
                {
                  id: 'file_2025_fall_biology601_002',
                  name: 'Genomics.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-09-12T15:30:00Z'
                },
                {
                  id: 'file_2025_fall_biology601_003',
                  name: 'Personalized_Treatment.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2025-09-19T11:45:00Z'
                },
                {
                  id: 'file_2025_fall_biology601_004',
                  name: 'Biomarkers.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2025-09-26T10:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_fall_english601',
              name: 'English 601',
              files: [
                {
                  id: 'file_2025_fall_english601_001',
                  name: 'Digital_Humanities.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-09-06T10:30:00Z'
                },
                {
                  id: 'file_2025_fall_english601_002',
                  name: 'Text_Analysis.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-09-13T12:15:00Z'
                },
                {
                  id: 'file_2025_fall_english601_003',
                  name: 'Computational_Linguistics.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2025-09-20T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_fall_history601',
              name: 'History 601',
              files: [
                {
                  id: 'file_2025_fall_history601_001',
                  name: 'Future_Studies.pdf',
                  mimeType: 'application/pdf',
                  size: 4194304,
                  createdTime: '2025-09-07T11:00:00Z'
                },
                {
                  id: 'file_2025_fall_history601_002',
                  name: 'Technological_Change.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2025-09-14T13:30:00Z'
                },
                {
                  id: 'file_2025_fall_history601_003',
                  name: 'Social_Impact.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2025-09-21T15:15:00Z'
                },
                {
                  id: 'file_2025_fall_history601_004',
                  name: 'Case_Studies.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 384000,
                  createdTime: '2025-09-28T10:45:00Z'
                },
                {
                  id: 'file_2025_fall_history601_005',
                  name: 'Predictions.pdf',
                  mimeType: 'application/pdf',
                  size: 1310720,
                  createdTime: '2025-10-05T12:30:00Z'
                }
              ]
            }
          ]
        },
        {
          id: 'sem_2025_spring',
          name: 'Spring 2025',
          subjects: [
            {
              id: 'subj_2025_spring_math602',
              name: 'Mathematics 602',
              files: [
                {
                  id: 'file_2025_spring_math602_001',
                  name: 'Arithmetic_Geometry.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2025-01-15T10:00:00Z'
                },
                {
                  id: 'file_2025_spring_math602_002',
                  name: 'Diophantine_Equations.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-01-22T13:45:00Z'
                },
                {
                  id: 'file_2025_spring_math602_003',
                  name: 'Elliptic_Curves.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-02-05T11:30:00Z'
                },
                {
                  id: 'file_2025_spring_math602_004',
                  name: 'Applications.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2025-03-15T14:00:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_spring_physics602',
              name: 'Physics 602',
              files: [
                {
                  id: 'file_2025_spring_physics602_001',
                  name: 'Quantum_Gravity.pdf',
                  mimeType: 'application/pdf',
                  size: 3670016,
                  createdTime: '2025-01-18T12:00:00Z'
                },
                {
                  id: 'file_2025_spring_physics602_002',
                  name: 'Spacetime_Quantization.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2025-01-25T14:30:00Z'
                },
                {
                  id: 'file_2025_spring_physics602_003',
                  name: 'Planck_Scale.png',
                  mimeType: 'image/png',
                  size: 1835008,
                  createdTime: '2025-02-08T11:15:00Z'
                },
                {
                  id: 'file_2025_spring_physics602_004',
                  name: 'Unification.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-02-22T10:00:00Z'
                },
                {
                  id: 'file_2025_spring_physics602_005',
                  name: 'Open_Problems.pdf',
                  mimeType: 'application/pdf',
                  size: 1572864,
                  createdTime: '2025-03-20T13:30:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_spring_computerscience602',
              name: 'Computer Science 602',
              files: [
                {
                  id: 'file_2025_spring_computerscience602_001',
                  name: 'Distributed_Systems.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2025-01-20T11:00:00Z'
                },
                {
                  id: 'file_2025_spring_computerscience602_002',
                  name: 'Consensus_Algorithms.pdf',
                  mimeType: 'application/pdf',
                  size: 2359296,
                  createdTime: '2025-01-27T13:30:00Z'
                },
                {
                  id: 'file_2025_spring_computerscience602_003',
                  name: 'Fault_Tolerance.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2025-02-10T10:45:00Z'
                },
                {
                  id: 'file_2025_spring_computerscience602_004',
                  name: 'Scalability.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-02-24T14:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_spring_chemistry602',
              name: 'Chemistry 602',
              files: [
                {
                  id: 'file_2025_spring_chemistry602_001',
                  name: 'Materials_Science.pdf',
                  mimeType: 'application/pdf',
                  size: 2621440,
                  createdTime: '2025-01-17T12:30:00Z'
                },
                {
                  id: 'file_2025_spring_chemistry602_002',
                  name: 'Advanced_Materials.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2025-01-24T14:00:00Z'
                },
                {
                  id: 'file_2025_spring_chemistry602_003',
                  name: 'Properties.png',
                  mimeType: 'image/png',
                  size: 1572864,
                  createdTime: '2025-02-07T11:30:00Z'
                },
                {
                  id: 'file_2025_spring_chemistry602_004',
                  name: 'Applications.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-02-21T10:15:00Z'
                }
              ]
            },
            {
              id: 'subj_2025_spring_biology602',
              name: 'Biology 602',
              files: [
                {
                  id: 'file_2025_spring_biology602_001',
                  name: 'Astrobiology.pdf',
                  mimeType: 'application/pdf',
                  size: 3145728,
                  createdTime: '2025-01-19T13:00:00Z'
                },
                {
                  id: 'file_2025_spring_biology602_002',
                  name: 'Extremophiles.png',
                  mimeType: 'image/png',
                  size: 2097152,
                  createdTime: '2025-01-26T15:30:00Z'
                },
                {
                  id: 'file_2025_spring_biology602_003',
                  name: 'Exoplanets.pdf',
                  mimeType: 'application/pdf',
                  size: 1835008,
                  createdTime: '2025-02-09T11:00:00Z'
                },
                {
                  id: 'file_2025_spring_biology602_004',
                  name: 'Search_for_Life.docx',
                  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  size: 512000,
                  createdTime: '2025-02-23T10:30:00Z'
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

export default mockDriveData;