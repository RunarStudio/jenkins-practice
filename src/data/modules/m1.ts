import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m1: CurriculumModule = {
  id: 'm1',
  number: 1,
  slug: 'arquitectura-agents',
  title: 'Arquitectura Controller / Agents & Docker Agents',
  shortTitle: 'Controller & Agents',
  minutes: 8,
  tags: ['agent', 'label', 'docker', 'executors'],
  summary: {
    solves:
      'Separa el cerebro (controller) de los músculos (agents) para que los builds no tumben la UI ni la cola.',
    when:
      'Siempre que pases de “un Jenkins en una VM” a un sistema con varios repos, Docker y picos de CI.',
    typicalError:
      'Dejar `agent any` y 2 executors en el controller: un `npm ci` pesado bloquea a todo el equipo.',
  },
  blocks: [
    {
      id: 'roles',
      title: 'Roles en 20 segundos',
      bullets: [
        '`controller`: UI, cola, credenciales, scheduling. Casi 0 builds.',
        '`agent`: máquina o contenedor que ejecuta `sh`, tests y deploys.',
        '`executor`: slot concurrente dentro de un agent. 4 executors = 4 builds a la vez.',
        '`label`: etiqueta (`linux`, `docker`, `gpu`) para enrutar stages.',
      ],
    },
    {
      id: 'docker-agents',
      title: 'Docker agents efímeros',
      bullets: [
        '`agent { docker { image \'node:20-alpine\' } }` levanta un contenedor por build.',
        'El `Jenkinsfile` declara la toolchain: Node, Maven, Python… sin pet agents.',
        'Usa `label \'linux && docker\'` para no caer en un agent Windows sin Docker.',
        'Imágenes pinned (`node:20.18-alpine`), nunca `latest` en CI.',
      ],
      code: `pipeline {
    agent {
        docker {
            image 'node:20-alpine'
            label 'linux && docker'
        }
    }
    stages {
        stage('Build') {
            steps { sh 'npm ci && npm run build' }
        }
    }
}`,
    },
    {
      id: 'never-controller',
      title: 'Nunca builds pesados en el controller',
      bullets: [
        'Pon `numExecutors = 0` en el controller en cuanto tengas agents.',
        '`agent any` es un atajo de tutorial; en DevOps usa labels.',
        'Workspace del controller = disco compartido con Jenkins home. Un leak duele a todos.',
      ],
      note: 'Los tutoriales oficiales usan `agent any` para arrancar. En producción, cámbialo el mismo día.',
    },
  ],
  playground: {
    stack: 'generic',
    defaultToggles: toggles({ dockerAgent: true, timeout: true }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm1-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt:
        'El controller tiene 2 executors y 30 developers. Los builds de Maven tardan 12 min. ¿Qué haces primero?',
      choices: [
        {
          id: 'a',
          label: 'Subir executors del controller a 8',
          correct: false,
        },
        {
          id: 'b',
          label: 'Poner executors del controller a 0 y lanzar agents con label `linux`',
          correct: true,
        },
        {
          id: 'c',
          label: 'Pedir a cada dev que lance el build en local',
          correct: false,
        },
      ],
      explanation:
        'El controller debe orquestar, no compilar. Agents con labels absorben la carga; más executors en el controller solo empeora el single point of failure.',
    },
    {
      id: 'm1-c2',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'Este Pipeline corre en cualquier nodo, incluido el controller. Elige el arreglo correcto.',
      brokenJenkinsfile: `pipeline {
    agent any
    stages {
        stage('Build') {
            steps { sh 'mvn -B clean package' }
        }
    }
}`,
      choices: [
        {
          id: 'a',
          label: "agent { docker { image 'maven:3.9.9-eclipse-temurin-21'; label 'linux && docker' } }",
          correct: true,
        },
        {
          id: 'b',
          label: 'Quitar el bloque agent para que Jenkins elija solo',
          correct: false,
        },
        {
          id: 'c',
          label: "agent { label 'controller' }",
          correct: false,
        },
      ],
      explanation:
        'Un Docker agent con label `linux && docker` aísla Maven y evita el controller. Sin `agent`, el Pipeline Declarative ni siquiera es válido.',
    },
    {
      id: 'm1-c3',
      kind: 'decision',
      title: 'Labels',
      prompt: 'Tienes agents `linux` y agents `linux && docker`. Un job necesita `docker build`. ¿Qué label usas?',
      choices: [
        { id: 'a', label: "`agent any`", correct: false },
        { id: 'b', label: "`agent { label 'linux && docker' }`", correct: true },
        { id: 'c', label: "`agent { label 'linux || docker' }`", correct: false },
      ],
      explanation:
        '`&&` exige ambas labels. `||` podría mandarte a un Linux sin Docker y el `docker build` fallaría a mitad de cola.',
    },
  ],
  checklist: [
    { id: 'm1-k1', label: 'Puedo explicar controller vs agent vs executor' },
    { id: 'm1-k2', label: 'Sé escribir un Docker agent con label' },
    { id: 'm1-k3', label: 'El controller de mi mental model tiene 0 executors' },
  ],
}
