package org.acme;

import io.a2a.server.tasks.TaskStore;
import io.a2a.spec.Task;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;

@Path("/my-tasks")
public class TaskResource {

  private final TaskStore taskStore;

  public TaskResource(TaskStore taskStore) {
    this.taskStore = taskStore;
  }

    @GET
    @Path("/{taskId}")
    @Produces("application/json")
    public Task getTask(@PathParam("taskId") String taskId) {
        return taskStore.get(taskId);
    }

    @GET
    @Path("/{taskId}/complete")
    @Produces("application/json")
    public Task completeTask(@PathParam("taskId") String taskId) {
        final var task =  taskStore.get(taskId);
        return task;
    }
}
