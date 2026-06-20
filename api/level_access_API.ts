export const fetchAccessLevels = async (userId: number) => {
    const response = await fetch(`http://127.0.0.1:8000/users/${userId}/access`);

    if (!response.ok) {
        const errorText = await response.text();
        console.error("Access levels error:", errorText);
        throw new Error(errorText);
    }

    const accessData = await response.json();

    console.log("DEBUG access levels:", accessData);

    const accessLevelsNumbers = accessData.map(
        (floor: any) => floor.floor_number
    );

    const hwResponse = await fetch("http://127.0.0.1:8000/elevator_hw/access-levels", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            levels: accessLevelsNumbers,
        }),
    });

    if (!hwResponse.ok) {
        const errorText = await hwResponse.text();
        console.error("Hardware error:", errorText);
        throw new Error("Could not send access levels to hardware");
    }

    return accessData;
};


export const requestSelectedFloor = async (userId: number, floorId: number) => {
    const queueResponse = await fetch("http://127.0.0.1:8000/access-requests/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            user_id: userId,
            floor_id: floorId,
        }),
    });

    if (!queueResponse.ok) {
        const errorText = await queueResponse.text();
        console.error("Queue error:", errorText);
        throw new Error("Could not create access request");
    }

    const queueData = await queueResponse.json();

    console.log("DEBUG queue created:", queueData);

    const processResponse = await fetch(
        "http://127.0.0.1:8000/access-requests/process-next",
        {
            method: "POST",
        }
    );

    if (!processResponse.ok) {
        const errorText = await processResponse.text();
        console.error("Process queue error:", errorText);
        throw new Error("Could not process access request");
    }

    const processData = await processResponse.json();

    console.log("DEBUG queue processed:", processData);

    return {
        queueData,
        processData,
    };
};