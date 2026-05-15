import { access } from "fs";

export const fetchAccessLevels = async (userId: number) => {
    const response = await fetch(`http://127.0.0.1:8000/users/${userId}/access`);

    if (!response.ok)
        throw new Error("Could not load access levels");

    const accessData = await response.json();

    console.log("DEBUG : ", accessData);    
   
    const accessLevelsNumbers = accessData.map((floor: any) => floor.floor_number);
   

    

    const hwResponse = await fetch("http://127.0.0.1:8000/elevator_hw/access-levels", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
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