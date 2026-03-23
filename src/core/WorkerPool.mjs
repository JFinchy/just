/**
 * ⚡ WorkerPool - The Theater Ensemble Manager
 * 
 * 🧠 Mental Model: Think of this as a theater manager who:
 * - 👥 Manages a troupe of actors (worker threads)
 * - 🎭 Assigns roles (test files) to available actors
 * - 📋 Tracks performances (test results) from all actors
 * - 🎪 Coordinates the entire production (parallel execution)
 * 
 * 🎯 Core Philosophy: "Maximum throughput with intelligent work distribution"
 * By running tests in parallel, we dramatically reduce total execution time!
 */

import { Worker } from 'worker_threads';
import { cpus } from 'os';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * 🎭 WorkerPool - The Ensemble Manager
 * 
 * 🧠 Mental Model: Like a theater director managing multiple stage crews.
 * Each crew (worker) can handle different scenes (test files) simultaneously.
 * 
 * 💡 Learning: This uses the "Worker Pool Pattern" for CPU-intensive tasks!
 */
export class WorkerPool {
  constructor(options = {}) {
    // ⚙️ Configuration
    this.maxWorkers = options.maxWorkers || Math.max(1, cpus().length - 1);
    this.workerScript = join(__dirname, 'TestWorker.mjs');
    
    // 👥 Worker management
    this.workers = new Map(); // workerId -> { worker, busy, currentTask }
    this.workQueue = [];      // Tasks waiting to be processed
    this.completedTasks = []; // Finished task results
    this.activeWorkers = 0;
    
    // 📊 Statistics
    this.stats = {
      totalTasks: 0,
      completedTasks: 0,
      failedTasks: 0,
      startTime: null,
      endTime: null
    };
    
    // 🎯 Event handling
    this.onTaskComplete = null;
    this.onProgress = null;
    this.onError = null;
  }

  /**
   * 🚀 initialize() - Set Up the Theater Troupe
   * 
   * Creates worker threads and prepares them for action.
   * Like hiring actors and getting them ready for rehearsal.
   */
  async initialize() {
    console.log(`🎭 Initializing WorkerPool with ${this.maxWorkers} workers...`);
    
    for (let i = 0; i < this.maxWorkers; i++) {
      await this.createWorker(i);
    }
    
    console.log(`✅ WorkerPool ready with ${this.workers.size} workers`);
  }

  /**
   * 👤 createWorker() - Hire a New Actor
   * 
   * Creates a new worker thread and sets up communication channels.
   */
  async createWorker(workerId) {
    try {
      const worker = new Worker(this.workerScript, {
        workerData: { workerId }
      });

      // 📞 Set up communication
      worker.on('message', (message) => this.handleWorkerMessage(workerId, message));
      worker.on('error', (error) => this.handleWorkerError(workerId, error));
      worker.on('exit', (code) => this.handleWorkerExit(workerId, code));

      // 📋 Track this worker
      this.workers.set(workerId, {
        worker,
        busy: false,
        currentTask: null,
        startTime: null
      });

      this.activeWorkers++;
    } catch (error) {
      console.error(`❌ Failed to create worker ${workerId}:`, error);
      throw error;
    }
  }

  /**
   * 🎯 execute() - Start the Show
   * 
   * Executes all tasks using the worker pool.
   * Like a director calling "ACTION!" for the entire production.
   */
  async execute(tasks) {
    if (tasks.length === 0) {
      return [];
    }

    this.stats.totalTasks = tasks.length;
    this.stats.startTime = Date.now();
    this.workQueue = [...tasks];
    this.completedTasks = [];

    console.log(`🎬 Starting execution of ${tasks.length} tasks across ${this.activeWorkers} workers`);

    // 🎭 Start distributing work
    this.distributeWork();

    // ⏳ Wait for all tasks to complete
    return new Promise((resolve, reject) => {
      const checkCompletion = () => {
        if (this.stats.completedTasks + this.stats.failedTasks === this.stats.totalTasks) {
          this.stats.endTime = Date.now();
          const duration = this.stats.endTime - this.stats.startTime;
          
          console.log(`\n🎉 All tasks completed in ${duration}ms`);
          console.log(`📊 Success: ${this.stats.completedTasks}, Failed: ${this.stats.failedTasks}`);
          
          resolve(this.completedTasks);
        } else {
          // Check again soon
          setTimeout(checkCompletion, 10);
        }
      };

      checkCompletion();
    });
  }

  /**
   * 🎪 distributeWork() - Assign Roles to Available Actors
   * 
   * Intelligently distributes tasks to available workers.
   * Like a casting director assigning roles based on availability.
   */
  distributeWork() {
    // 🔍 Find available workers
    for (const [workerId, workerInfo] of this.workers) {
      if (!workerInfo.busy && this.workQueue.length > 0) {
        const task = this.workQueue.shift();
        this.assignTaskToWorker(workerId, task);
      }
    }
  }

  /**
   * 🎭 assignTaskToWorker() - Give an Actor Their Role
   * 
   * Assigns a specific task to a specific worker.
   */
  assignTaskToWorker(workerId, task) {
    const workerInfo = this.workers.get(workerId);
    if (!workerInfo || workerInfo.busy) {
      // Put task back in queue
      this.workQueue.unshift(task);
      return;
    }

    workerInfo.busy = true;
    workerInfo.currentTask = task;
    workerInfo.startTime = Date.now();

    // 📞 Send task to worker
    workerInfo.worker.postMessage({
      type: 'EXECUTE_TASK',
      task
    });

    console.log(`🎯 Assigned task "${task.name}" to worker ${workerId}`);
  }

  /**
   * 📞 handleWorkerMessage() - Listen to Actor Updates
   * 
   * Handles messages from worker threads.
   * Like a stage manager receiving updates from actors.
   */
  handleWorkerMessage(workerId, message) {
    const workerInfo = this.workers.get(workerId);
    
    switch (message.type) {
      case 'TASK_COMPLETE':
        this.handleTaskComplete(workerId, message.result);
        break;
      
      case 'TASK_FAILED':
        this.handleTaskFailed(workerId, message.error);
        break;
      
      case 'PROGRESS':
        this.handleProgress(workerId, message.data);
        break;
      
      default:
        console.log(`📞 Worker ${workerId}:`, message);
    }
  }

  /**
   * ✅ handleTaskComplete() - Celebrate Success
   * 
   * Handles successful task completion from a worker.
   */
  handleTaskComplete(workerId, result) {
    const workerInfo = this.workers.get(workerId);
    const duration = Date.now() - workerInfo.startTime;
    
    this.stats.completedTasks++;
    this.completedTasks.push(result);
    
    console.log(`✅ Task "${workerInfo.currentTask.name}" completed by worker ${workerId} in ${duration}ms`);
    
    // 🎭 Free up the worker for new tasks
    workerInfo.busy = false;
    workerInfo.currentTask = null;
    workerInfo.startTime = null;
    
    // 🎪 Continue distributing work
    this.distributeWork();
    
    // 📊 Report progress
    if (this.onTaskComplete) {
      this.onTaskComplete(result);
    }
    
    if (this.onProgress) {
      this.onProgress({
        completed: this.stats.completedTasks,
        total: this.stats.totalTasks,
        percentage: (this.stats.completedTasks / this.stats.totalTasks) * 100
      });
    }
  }

  /**
   * ❌ handleTaskFailed() - Handle Setbacks
   * 
   * Handles failed task execution from a worker.
   */
  handleTaskFailed(workerId, error) {
    const workerInfo = this.workers.get(workerId);
    
    this.stats.failedTasks++;
    
    console.error(`❌ Task "${workerInfo.currentTask?.name}" failed in worker ${workerId}:`, error);
    
    // 🎭 Free up the worker
    workerInfo.busy = false;
    workerInfo.currentTask = null;
    workerInfo.startTime = null;
    
    // 🎪 Continue with remaining work
    this.distributeWork();
    
    if (this.onError) {
      this.onError(error);
    }
  }

  /**
   * 📊 handleProgress() - Track Rehearsal Progress
   */
  handleProgress(workerId, progressData) {
    if (this.onProgress) {
      this.onProgress(progressData);
    }
  }

  /**
   * 🚨 handleWorkerError() - Handle Actor Emergencies
   */
  handleWorkerError(workerId, error) {
    console.error(`🚨 Worker ${workerId} error:`, error);
    
    // TODO: Implement worker recovery/replacement
    if (this.onError) {
      this.onError(error);
    }
  }

  /**
   * 👋 handleWorkerExit() - Handle Actor Departures
   */
  handleWorkerExit(workerId, code) {
    console.log(`👋 Worker ${workerId} exited with code ${code}`);
    
    this.workers.delete(workerId);
    this.activeWorkers--;
    
    // TODO: Recreate worker if needed
  }

  /**
   * 🧹 shutdown() - End the Production
   * 
   * Gracefully shuts down all worker threads.
   * Like dismissing the entire cast after the show.
   */
  async shutdown() {
    console.log('🧹 Shutting down WorkerPool...');
    
    const shutdownPromises = [];
    
    for (const [workerId, workerInfo] of this.workers) {
      shutdownPromises.push(
        new Promise((resolve) => {
          workerInfo.worker.postMessage({ type: 'SHUTDOWN' });
          workerInfo.worker.on('exit', () => resolve());
          
          // Force termination after timeout
          setTimeout(() => {
            workerInfo.worker.terminate();
            resolve();
          }, 5000);
        })
      );
    }
    
    await Promise.all(shutdownPromises);
    this.workers.clear();
    this.activeWorkers = 0;
    
    console.log('✅ WorkerPool shutdown complete');
  }

  /**
   * 📊 getStats() - Performance Review
   * 
   * Returns execution statistics.
   */
  getStats() {
    const duration = this.stats.endTime ? 
      this.stats.endTime - this.stats.startTime : 
      Date.now() - this.stats.startTime;
      
    return {
      ...this.stats,
      duration,
      successRate: this.stats.totalTasks > 0 ? 
        (this.stats.completedTasks / this.stats.totalTasks) * 100 : 0,
      averageTaskTime: this.stats.completedTasks > 0 ? 
        duration / this.stats.completedTasks : 0
    };
  }
} 